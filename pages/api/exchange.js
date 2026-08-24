// pages/api/exchange.js
// Módulo de CÂMBIO.
// Usa a API pública e gratuita Frankfurter (https://www.frankfurter.app),
// que não exige chave de API e é mantida com dados do Banco Central Europeu.
//
// Detalhe importante de implementação: pedimos as taxas com base no Franco
// Suíço (CHF), uma moeda NEUTRA que não é exibida no gráfico — em vez de usar
// uma das 4 moedas de interesse (ex.: EUR) como base. Se uma das moedas
// exibidas fosse a própria base, ela ficaria matematicamente fixa em 1 o
// gráfico inteiro, parecendo um erro (foi o que acontecia antes).
//
// Além disso, USD/EUR variam perto de 1 enquanto BRL e JPY variam na casa de
// 5-6 e 150-160 — no mesmo eixo, USD e EUR ficam visualmente esmagados perto
// do zero, parecendo "sumir". Por isso a série retornada já vem NORMALIZADA
// em índice-base-100 (variação % desde o início do período), que é a forma
// padrão de comparar moedas de magnitudes diferentes no mesmo gráfico.

const NEUTRAL_BASE = "CHF";
const CURRENCIES = ["USD", "BRL", "EUR", "JPY"];

export default async function handler(req, res) {
  const days = Number(req.query.days) > 0 ? Number(req.query.days) : 7;

  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);

  const fmt = (d) => d.toISOString().slice(0, 10);
  const url = `https://api.frankfurter.app/${fmt(start)}..${fmt(end)}?from=${NEUTRAL_BASE}&to=${CURRENCIES.join(",")}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API de câmbio retornou status ${response.status}`);
    }
    const data = await response.json();

    const rawSeries = Object.entries(data.rates || {})
      .map(([date, rates]) => ({ date, ...rates }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (rawSeries.length === 0) {
      throw new Error("API de câmbio não retornou dados para o período.");
    }

    // Índice-base-100: cada moeda começa em 100 no primeiro dia da série,
    // e as linhas seguintes mostram a variação percentual acumulada.
    const firstDay = rawSeries[0];
    const series = rawSeries.map((day) => {
      const point = { date: day.date };
      CURRENCIES.forEach((c) => {
        if (typeof day[c] === "number" && typeof firstDay[c] === "number" && firstDay[c] !== 0) {
          point[c] = Number(((day[c] / firstDay[c]) * 100).toFixed(2));
        }
      });
      return point;
    });

    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=300");
    res.status(200).json({
      series,
      rawSeries,
      mode: "indice-base-100",
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(502).json({
      error: true,
      message: "Não foi possível carregar os dados de câmbio no momento. Tente novamente em instantes.",
      detail: err.message,
    });
  }
}
