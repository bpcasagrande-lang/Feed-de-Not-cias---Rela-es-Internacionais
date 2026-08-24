// pages/api/summary.js
// Módulo de GERAÇÃO DO RESUMO DO DIA.
//
// Passo 1: busca as notícias do dia (reaproveita a lógica de /api/news).
// Passo 2: seleciona as mais relevantes por região (Brasil / regional / global)
//          e por diversidade de temas.
// Passo 3: ==== PONTO DE INTEGRAÇÃO COM API DE IA ====
//          Aqui é onde entra a chamada para um modelo de linguagem (ex: API da
//          Anthropic, endpoint /v1/messages, modelo Claude) para transformar os
//          itens selecionados em um texto corrido e sintetizado, com marcações
//          [[ref:N]] indicando de qual notícia cada trecho deriva — essas
//          marcações são convertidas em links reais (meta-links) no passo 4.
//          Sem uma ANTHROPIC_API_KEY configurada, o sistema usa um resumo
//          gerado por template (determinístico, sem IA) como fallback --
//          funcional, porém mais mecânico que um resumo redigido por IA.
// Passo 4: converte as marcações [[ref:N]] em links reais para a notícia
//          original e anexa as imagens das notícias mais citadas.

import { SOURCES, THEME_LABEL } from "../../lib/sources";

async function getTodaysNews(req) {
  const proto = req.headers["x-forwarded-proto"] || "http";
  const host = req.headers.host;
  const r = await fetch(`${proto}://${host}/api/news`);
  if (!r.ok) throw new Error("Falha ao buscar notícias para o resumo.");
  return r.json();
}

function pickHighlights(items) {
  const today = new Date().toDateString();
  const isToday = (it) => it.publishedAt && new Date(it.publishedAt).toDateString() === today;

  const brasil = items.filter((it) => it.region === "brasil" && isToday(it)).slice(0, 4);
  const global = items.filter((it) => it.region === "internacional" && isToday(it)).slice(0, 6);

  // fallback: se não houver nada "de hoje" (ex.: fusos horários dos feeds),
  // usa os itens mais recentes disponíveis em vez de devolver um resumo vazio.
  const brasilFinal = brasil.length ? brasil : items.filter((it) => it.region === "brasil").slice(0, 4);
  const globalFinal = global.length ? global : items.filter((it) => it.region === "internacional").slice(0, 6);

  return { brasil: brasilFinal, global: globalFinal };
}

// Estrutura de saída (tanto do fallback quanto da IA): duas seções fixas
// ("Panorama Nacional" e "Panorama Internacional"), cada uma com um parágrafo
// curto de conexão + uma lista de destaques (cada um com link real para a
// notícia). Isso troca o texto corrido único por algo mais escaneável,
// mantendo a ideia de "briefing sintetizado" (não é só uma lista de manchetes soltas).

// ---- Ponto de integração com API de IA ----
async function generateWithAI(highlights) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null; // sem chave configurada -> quem chamou usa o fallback por template

  const allItems = [...highlights.brasil, ...highlights.global];
  const itemsList = allItems
    .map((it, i) => `[${i}] (${it.source}, ${it.region}) ${it.title} — ${it.summary}`)
    .join("\n");

  const prompt = `Você é um analista de Relações Internacionais escrevendo o briefing diário para outros profissionais da área.
Com base nas notícias abaixo, responda APENAS com um JSON válido (sem markdown, sem texto fora do JSON) no formato:
{
  "narrative": "um parágrafo corrido (4-6 frases) sintetizando e conectando os principais acontecimentos do dia, nacionais e internacionais, como a abertura de um briefing",
  "sections": [
    { "heading": "Panorama Nacional", "intro": "1-2 frases conectando os fatos do Brasil", "bullets": [{"text": "frase curta e específica sobre um fato", "ref": 0}] },
    { "heading": "Panorama Internacional", "intro": "1-2 frases conectando os fatos globais/regionais", "bullets": [{"text": "frase curta e específica", "ref": 3}] }
  ]
}
O campo "ref" deve ser o número entre colchetes [N] da notícia correspondente na lista abaixo.

Notícias:
${itemsList}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();
  const rawText = (data.content || []).map((c) => c.text || "").join("\n");
  try {
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    return { narrative: parsed.narrative, sections: parsed.sections, refs: allItems };
  } catch {
    return null; // JSON inválido -> cai no fallback por template
  }
}

// ---- Fallback determinístico (sem IA), sempre funcional ----
function generateTemplateSummary(highlights) {
  const allItems = [...highlights.brasil, ...highlights.global];
  let idx = 0;

  const brasilBullets = highlights.brasil.map((it) => {
    const bullet = { text: it.title, ref: idx };
    idx++;
    return bullet;
  });

  const globalBullets = highlights.global.map((it) => {
    const themeLabel = THEME_LABEL[it.themes[0]] || "cenário internacional";
    const bullet = { text: `[${themeLabel}] ${it.title}`, ref: idx };
    idx++;
    return bullet;
  });

  const sections = [
    {
      heading: "Panorama Nacional",
      intro: brasilBullets.length
        ? "Principais movimentos no Brasil nas últimas horas, segundo as fontes monitoradas:"
        : "Sem grandes destaques nacionais nas fontes monitoradas nas últimas horas.",
      bullets: brasilBullets,
    },
    {
      heading: "Panorama Internacional",
      intro: globalBullets.length
        ? "No plano regional e global, os fatos que mais se destacam hoje:"
        : "Sem grandes destaques internacionais nas fontes monitoradas nas últimas horas.",
      bullets: globalBullets,
    },
  ];

  const brasilTitles = highlights.brasil.map((it) => it.title);
  const globalTitles = highlights.global.map((it) => it.title);

  const brasilThemeCounts = countThemes(highlights.brasil);
  const globalThemeCounts = countThemes(highlights.global);
  const topThemes = (counts) =>
    Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => (THEME_LABEL[t] || t).toLowerCase());

  const narrativeParts = [];
  if (brasilTitles.length) {
    const themes = topThemes(brasilThemeCounts);
    narrativeParts.push(
      `No Brasil, o noticiário do dia se concentra principalmente em ${themes.join(" e ") || "assuntos diversos"}, com ${brasilTitles.length} desenvolvimento${brasilTitles.length > 1 ? "s" : ""} relevante${brasilTitles.length > 1 ? "s" : ""} acompanhado${brasilTitles.length > 1 ? "s" : ""} pelas fontes monitoradas.`
    );
  } else {
    narrativeParts.push("No Brasil, não há grandes desenvolvimentos registrados pelas fontes monitoradas nas últimas horas.");
  }
  if (globalTitles.length) {
    const themes = topThemes(globalThemeCounts);
    narrativeParts.push(
      `No cenário internacional, os holofotes recaem sobre ${themes.join(" e ") || "múltiplas frentes"}, refletindo o andamento de negociações e movimentações em diferentes regiões do globo.`
    );
  } else {
    narrativeParts.push("No cenário internacional, não há grandes desenvolvimentos registrados pelas fontes monitoradas nas últimas horas.");
  }
  const narrative = narrativeParts.join(" ");

  return { narrative, sections, refs: allItems };
}

function countThemes(items) {
  const counts = {};
  items.forEach((it) => {
    (it.themes || []).forEach((t) => {
      counts[t] = (counts[t] || 0) + 1;
    });
  });
  return counts;
}

function resolveSectionLinks(sections, refs) {
  return sections.map((section) => ({
    ...section,
    bullets: (section.bullets || [])
      .map((b) => {
        const item = refs[b.ref];
        if (!item) return null;
        return { text: b.text, link: item.link, source: item.source };
      })
      .filter(Boolean),
  }));
}

export default async function handler(req, res) {
  try {
    const { items, failedSources } = await getTodaysNews(req);
    const highlights = pickHighlights(items);

    const aiResult = await generateWithAI(highlights).catch(() => null);
    const { narrative, sections, refs } = aiResult || generateTemplateSummary(highlights);

    const resolvedSections = resolveSectionLinks(sections, refs);
    const images = [...highlights.brasil, ...highlights.global]
      .filter((it) => it.image)
      .slice(0, 4)
      .map((it) => ({ url: it.image, title: it.title, link: it.link }));

    res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=120");
    res.status(200).json({
      narrative,
      sections: resolvedSections,
      images,
      generatedBy: aiResult ? "ia" : "template",
      failedSources,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: true, message: "Não foi possível gerar o resumo do dia.", detail: err.message });
  }
}
