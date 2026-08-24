import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
} from "recharts";
import Layout from "../components/Layout";

const CURRENCIES = [
  { key: "USD", label: "Dólar (USD)", color: "#2a4d7a" },
  { key: "BRL", label: "Real (BRL)", color: "#3d9a5a" },
  { key: "EUR", label: "Euro (EUR)", color: "#b4924a" },
  { key: "JPY", label: "Iene (JPY)", color: "#9c2b2b" },
];

export default function Cambio() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setStatus("loading");
    fetch(`/api/exchange?days=${days}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.error) throw new Error(json.message);
        setData(json);
        setStatus("ok");
      })
      .catch(() => setStatus("error"));
  }, [days]);

  return (
    <Layout>
      <h1 className="section-heading">Câmbio — flutuação de moedas (índice, base 100)</h1>

      <div className="toolbar">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={1}>Últimas 24h</option>
          <option value={7}>Últimos 7 dias</option>
          <option value={30}>Últimos 30 dias</option>
        </select>
      </div>

      {status === "loading" && <p>Carregando dados de câmbio...</p>}

      {status === "error" && (
        <div className="error-banner">
          Não foi possível carregar os dados de câmbio agora (fonte: Frankfurter API). Tente novamente em instantes.
        </div>
      )}

      {status === "ok" && data && (
        <>
          <div className="chart-legend">
            {CURRENCIES.map((c) => (
              <span key={c.key}>
                <span className="legend-swatch" style={{ background: c.color }} />
                {c.label}
              </span>
            ))}
          </div>

          <div style={{ width: "100%", height: 380, maxWidth: 900 }}>
            <ResponsiveContainer>
              <LineChart data={data.series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e0cc" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                <YAxis tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }} />
                <Tooltip />
                <Legend />
                {CURRENCIES.map((c) => (
                  <Line
                    key={c.key}
                    type="monotone"
                    dataKey={c.key}
                    stroke={c.color}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "#6b6250", marginTop: 12 }}>
            Fonte: Frankfurter API (dados do Banco Central Europeu, sem necessidade de chave). Cada linha é um índice
            começando em 100 no início do período — o que sobe/desce é a variação percentual acumulada de cada moeda,
            o que permite comparar USD, BRL, EUR e JPY no mesmo gráfico mesmo tendo magnitudes muito diferentes entre si.
          </p>
        </>
      )}
    </Layout>
  );
}
