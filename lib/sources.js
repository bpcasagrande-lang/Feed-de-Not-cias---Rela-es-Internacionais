// lib/sources.js
// Base de fontes usadas no agregador. Cada fonte tem:
// - rssUrl: feed RSS real e público do veículo
// - spectrum: classificação aproximada de espectro político/editorial
// - spectrumBasis: metodologia de referência usada como base da classificação
//
// IMPORTANTE (leia a explicação enviada junto com o sistema):
// A classificação de espectro político de veículos de imprensa é inerentemente
// contestável e varia entre metodologias (AllSides, Media Bias/Fact Check, Ad Fontes Media,
// e equivalentes acadêmicos brasileiros). As classificações abaixo são uma aproximação
// editorial, inspirada nessas metodologias públicas, e devem ser tratadas como um guia,
// não como um veredito definitivo. Ajuste-as livremente no arquivo abaixo conforme sua
// própria pesquisa ou preferência editorial.

export const SPECTRUM = {
  ESQ_RADICAL: "esquerda-radical",
  ESQUERDA: "esquerda",
  CENTRO_ESQ: "centro-esquerda",
  CENTRO: "centro",
  CENTRO_DIR: "centro-direita",
  DIREITA: "direita",
  EXTREMA_DIR: "extrema-direita",
};

export const SPECTRUM_LABEL = {
  [SPECTRUM.ESQ_RADICAL]: "Esquerda radical",
  [SPECTRUM.ESQUERDA]: "Esquerda",
  [SPECTRUM.CENTRO_ESQ]: "Centro-esquerda",
  [SPECTRUM.CENTRO]: "Centro",
  [SPECTRUM.CENTRO_DIR]: "Centro-direita",
  [SPECTRUM.DIREITA]: "Direita",
  [SPECTRUM.EXTREMA_DIR]: "Extrema-direita",
};

export const SOURCES = [
  // ---------- BRASIL ----------
  {
    id: "brasil-de-fato",
    name: "Brasil de Fato",
    region: "brasil",
    rssUrl: "https://www.brasildefato.com.br/rss2.xml",
    spectrum: SPECTRUM.ESQUERDA,
    spectrumBasis: "Autodeclarado como veículo popular e de esquerda; consenso jornalístico/acadêmico brasileiro.",
  },
  {
    id: "carta-capital",
    name: "CartaCapital",
    region: "brasil",
    rssUrl: "https://www.cartacapital.com.br/feed/",
    spectrum: SPECTRUM.CENTRO_ESQ,
    spectrumBasis: "Classificação editorial consolidada na imprensa brasileira (linha progressista).",
  },
  {
    id: "folha",
    name: "Folha de S.Paulo",
    region: "brasil",
    rssUrl: "https://feeds.folha.uol.com.br/poder/rss091.xml",
    spectrum: SPECTRUM.CENTRO,
    spectrumBasis: "Amplamente classificado como centro/centro-esquerda moderado por analistas de mídia brasileiros.",
  },
  {
    id: "g1",
    name: "G1 (Globo)",
    region: "brasil",
    rssUrl: "https://g1.globo.com/rss/g1/politica/",
    spectrum: SPECTRUM.CENTRO,
    spectrumBasis: "Cobertura factual predominante; leve inclinação centro-direita apontada por parte da literatura acadêmica.",
  },
  {
    id: "estadao",
    name: "O Estado de S. Paulo",
    region: "brasil",
    rssUrl: "https://www.estadao.com.br/rss/ultimas.xml",
    spectrum: SPECTRUM.CENTRO_DIR,
    spectrumBasis: "Linha editorial liberal-conservadora historicamente reconhecida.",
  },
  {
    id: "poder360",
    name: "Poder360",
    region: "brasil",
    rssUrl: "https://www.poder360.com.br/feed/",
    spectrum: SPECTRUM.CENTRO_DIR,
    spectrumBasis: "Cobertura de bastidores políticos com viés liberal-conservador apontado por observadores de mídia.",
  },
  {
    id: "gazeta-do-povo",
    name: "Gazeta do Povo",
    region: "brasil",
    rssUrl: "https://www.gazetadopovo.com.br/feed/rss/",
    spectrum: SPECTRUM.DIREITA,
    spectrumBasis: "Linha editorial conservadora assumida pelo próprio veículo.",
  },

  // ---------- INTERNACIONAL ----------
  {
    id: "aljazeera",
    name: "Al Jazeera English",
    region: "internacional",
    rssUrl: "https://www.aljazeera.com/xml/rss/all.xml",
    spectrum: SPECTRUM.CENTRO_ESQ,
    spectrumBasis: "Classificação usual em levantamentos tipo AllSides/MBFC para cobertura internacional.",
  },
  {
    id: "guardian",
    name: "The Guardian (World)",
    region: "internacional",
    rssUrl: "https://www.theguardian.com/world/rss",
    spectrum: SPECTRUM.ESQUERDA,
    spectrumBasis: "Classificação recorrente em AllSides e Media Bias/Fact Check.",
  },
  {
    id: "bbc",
    name: "BBC News (World)",
    region: "internacional",
    rssUrl: "http://feeds.bbci.co.uk/news/world/rss.xml",
    spectrum: SPECTRUM.CENTRO,
    spectrumBasis: "Classificada como centro em AllSides e MBFC, apesar de debates recorrentes sobre o tema.",
  },
  {
    id: "dw",
    name: "Deutsche Welle (English)",
    region: "internacional",
    rssUrl: "https://rss.dw.com/xml/rss-en-all",
    spectrum: SPECTRUM.CENTRO,
    spectrumBasis: "Veículo público alemão, classificado como centro por observadores de mídia internacionais.",
  },
  {
    id: "nyt",
    name: "The New York Times (World)",
    region: "internacional",
    rssUrl: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    spectrum: SPECTRUM.CENTRO_ESQ,
    spectrumBasis: "Classificação recorrente em AllSides e MBFC.",
  },
  {
    id: "lemonde",
    name: "Le Monde (International)",
    region: "internacional",
    rssUrl: "https://www.lemonde.fr/international/rss_full.xml",
    spectrum: SPECTRUM.CENTRO_ESQ,
    spectrumBasis: "Classificação usual na imprensa francesa e em levantamentos europeus de mídia.",
  },
  {
    id: "foxnews",
    name: "Fox News (World)",
    region: "internacional",
    rssUrl: "https://moxie.foxnews.com/google-publisher/world.xml",
    spectrum: SPECTRUM.DIREITA,
    spectrumBasis: "Classificação amplamente consolidada em AllSides e MBFC.",
  },
  {
    id: "economist",
    name: "The Economist (International)",
    region: "internacional",
    rssUrl: "https://www.economist.com/international/rss.xml",
    spectrum: SPECTRUM.CENTRO_DIR,
    spectrumBasis: "Linha liberal-econômica clássica; classificado como centro/centro-direita em levantamentos de mídia.",
  },
];

export const THEMES = [
  "economia",
  "guerras-conflitos",
  "esportes",
  "diplomacia",
  "meio-ambiente",
  "eleicoes",
  "politica-externa",
  "politica-interna",
  "negociacoes-acordos",
];

export const THEME_LABEL = {
  "economia": "Economia",
  "guerras-conflitos": "Guerras e conflitos",
  "esportes": "Esportes e RI",
  "diplomacia": "Diplomacia",
  "meio-ambiente": "Meio ambiente",
  "eleicoes": "Eleições",
  "politica-externa": "Política externa",
  "politica-interna": "Política interna",
  "negociacoes-acordos": "Negociações e acordos",
};

// Classificação simples por palavras-chave no título/resumo — usada como
// primeira aproximação. Numa versão futura, o ideal é substituir isso por
// uma classificação via modelo de linguagem (mesmo ponto de integração
// sugerido para o Resumo do Dia, ver lib/summary.js).
const THEME_KEYWORDS = {
  economia: ["economia", "econôm", "pib", "inflação", "mercado", "comércio", "tarifa", "juros", "moeda"],
  "guerras-conflitos": ["guerra", "conflito", "ataque", "militar", "invasão", "cessar-fogo", "bombardeio", "tropas"],
  esportes: ["olimpíad", "copa do mundo", "fifa", "esport", "atleta", "seleção", "campeonato"],
  diplomacia: ["diplomac", "embaixad", "chanceler", "cúpula", "onu", "conselho de segurança"],
  "meio-ambiente": ["clima", "climátic", "cop", "meio ambiente", "aquecimento global", "emissões", "desmatamento"],
  eleicoes: ["eleiç", "eleitor", "urna", "candidat", "voto", "pleito"],
  "politica-externa": ["política externa", "sanç", "relações exteriores", "bilateral", "multilateral"],
  "politica-interna": ["congresso", "senado", "parlamento", "governo", "ministério", "presidente"],
  "negociacoes-acordos": ["acordo", "tratado", "negociaç", "assinatura", "adesão"],
};

export function classifyThemes(text) {
  const lower = (text || "").toLowerCase();
  const matches = Object.entries(THEME_KEYWORDS)
    .filter(([, keywords]) => keywords.some((k) => lower.includes(k)))
    .map(([theme]) => theme);
  return matches.length > 0 ? matches : ["politica-externa"]; // fallback razoável para conteúdo de RI
}

// Detecção de relevância para a Seção Brasil, baseada em CONTEÚDO (não na
// origem da fonte). Isso permite que notícias sobre o Brasil publicadas por
// veículos internacionais (ex.: Guardian, BBC) também apareçam na seção, e
// filtra fora notícias de fontes brasileiras que na verdade tratam de outros
// países (ex.: uma nota da Folha sobre eleição em outro país).
const BRAZIL_KEYWORDS = [
  "brasil", "brasileir", "brazil", "brazilian",
  "lula", "planalto", "itamaraty", "congresso nacional", "congresso",
  "são paulo", "rio de janeiro", "brasília", "brasilia",
  "petrobras", "bndes", "banco central do brasil", "bacen",
  "supremo tribunal federal", " stf ", "câmara dos deputados", "senado federal",
  "governo federal", "real (moeda)", "reforma tributária", "amazônia",
];

export function isBrazilRelated(text) {
  const lower = ` ${(text || "").toLowerCase()} `;
  return BRAZIL_KEYWORDS.some((k) => lower.includes(k));
}
