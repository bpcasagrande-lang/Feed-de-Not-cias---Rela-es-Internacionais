// pages/api/news.js
// Módulo de COLETA DE NOTÍCIAS.
// Busca os feeds RSS reais definidos em lib/sources.js, normaliza os itens,
// classifica por tema (lib/sources.js -> classifyThemes) e devolve um único
// array ordenado por data, pronto para o front-end renderizar em cards.
//
// Tratamento de erro: se uma fonte falhar (timeout, feed fora do ar, RSS
// malformado), ela é ignorada individualmente e reportada em `failedSources`
// — o restante do agregado continua funcionando normalmente. Isso evita que
// uma fonte instável derrube o feed inteiro.

import Parser from "rss-parser";
import iconv from "iconv-lite";
import { SOURCES, classifyThemes, isBrazilRelated } from "../../lib/sources";

const parser = new Parser({
  customFields: {
    item: [
      ["media:content", "mediaContent", { keepArray: true }],
      ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
      ["enclosure", "enclosureRaw"],
    ],
  },
});

// Descobre o charset REAL do feed (ex.: ISO-8859-1, Windows-1252) a partir do
// cabeçalho Content-Type da resposta ou da declaração <?xml ... encoding="..."?>
// no próprio arquivo. É essa etapa que faltava antes: sem ela, qualquer feed
// que não seja UTF-8 chega corrompido de forma IRRECUPERÁVEL (os bytes
// originais de letras acentuadas e "ç" são perdidos assim que o texto é lido
// com o encoding errado, e não há como consertar depois — por isso a correção
// precisa acontecer aqui, na leitura dos bytes brutos, e não no texto já pronto.
function detectCharset(buffer, contentTypeHeader) {
  const headerMatch = /charset=([^;]+)/i.exec(contentTypeHeader || "");
  if (headerMatch) return headerMatch[1].trim().toLowerCase();

  const preview = buffer.slice(0, 200).toString("ascii");
  const xmlMatch = /encoding=["']([^"']+)["']/i.exec(preview);
  if (xmlMatch) return xmlMatch[1].trim().toLowerCase();

  return "utf-8";
}

async function fetchAndParseFeed(rssUrl) {
  const response = await fetch(rssUrl, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; SistemaRI/1.0)" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Feed retornou status ${response.status}`);

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const charset = detectCharset(buffer, response.headers.get("content-type"));

  const xml = iconv.encodingExists(charset) ? iconv.decode(buffer, charset) : buffer.toString("utf-8");
  return parser.parseString(xml);
}

// Decodifica entidades HTML (ex.: "&quot;", "&amp;") que alguns feeds deixam
// literalmente no texto em vez de caracteres reais — problema independente
// do charset, então continua necessário mesmo com a leitura de bytes correta.
const HTML_ENTITIES = {
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'",
  "&apos;": "'", "&nbsp;": " ", "&ndash;": "–", "&mdash;": "—",
  "&ldquo;": "\u201c", "&rdquo;": "\u201d", "&lsquo;": "\u2018", "&rsquo;": "\u2019",
};

function sanitizeText(text) {
  if (!text) return "";
  return String(text)
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&\w+;/g, (entity) => HTML_ENTITIES[entity] || entity)
    .trim();
}

// Tenta várias formas de imagem que os feeds RSS usam, na ordem mais confiável
// primeiro. Feeds diferentes anunciam imagem de jeitos diferentes, e nem todo
// item de fato tem uma imagem própria — nesse caso o retorno é null e o
// card mostra o ícone de fallback (comportamento esperado, não erro).
function extractImage(item) {
  if (item.enclosure && item.enclosure.url && /image/.test(item.enclosure.type || "")) {
    return item.enclosure.url;
  }
  if (Array.isArray(item.mediaContent) && item.mediaContent.length) {
    const withImage = item.mediaContent.find((m) => m.$ && m.$.url);
    if (withImage) return withImage.$.url;
  }
  if (Array.isArray(item.mediaThumbnail) && item.mediaThumbnail.length) {
    const thumb = item.mediaThumbnail.find((m) => m.$ && m.$.url);
    if (thumb) return thumb.$.url;
  }
  if (item.enclosure && item.enclosure.url) return item.enclosure.url;
  // tenta achar uma <img> dentro do HTML do conteúdo completo
  const html = item["content:encoded"] || item.content || item.summary || "";
  const match = html.match(/<img[^>]+src="([^">]+)"/i);
  return match ? match[1] : null;
}

async function fetchSource(source) {
  try {
    const feed = await fetchAndParseFeed(source.rssUrl);
    return (feed.items || []).slice(0, 20).map((item) => {
      const title = sanitizeText(item.title) || "(sem título)";
      const summary = sanitizeText(item.contentSnippet || item.summary || "").slice(0, 240);
      const themes = classifyThemes(`${title} ${summary}`);
      return {
        id: `${source.id}-${item.guid || item.link}`,
        title,
        summary,
        link: item.link,
        image: extractImage(item),
        publishedAt: item.isoDate || item.pubDate || null,
        source: source.name,
        sourceId: source.id,
        region: source.region,
        spectrum: source.spectrum,
        spectrumBasis: source.spectrumBasis,
        themes,
        brazilRelated: isBrazilRelated(`${title} ${summary}`),
      };
    });
  } catch (err) {
    return { error: true, sourceId: source.id, sourceName: source.name, message: err.message };
  }
}

export default async function handler(req, res) {
  try {
    const results = await Promise.all(SOURCES.map(fetchSource));

    const items = results.filter((r) => Array.isArray(r)).flat();
    const failedSources = results
      .filter((r) => !Array.isArray(r))
      .map((r) => ({ sourceId: r.sourceId, sourceName: r.sourceName, message: r.message }));

    items.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

    res.setHeader("Cache-Control", "s-maxage=180, stale-while-revalidate=60");
    res.status(200).json({
      items,
      count: items.length,
      failedSources,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Falha ao agregar notícias.", message: err.message });
  }
}
