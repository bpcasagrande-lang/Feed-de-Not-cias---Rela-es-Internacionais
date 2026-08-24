import { useEffect, useState } from "react";
import Layout from "../components/Layout";

export default function Resumo() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    fetch("/api/summary")
      .then((r) => r.json())
      .then((json) => {
        if (json.error) throw new Error(json.message);
        setData(json);
        setStatus("ok");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <Layout>
      <h1 className="section-heading">Resumo do dia — briefing</h1>

      {status === "loading" && <p>Sintetizando o briefing do dia a partir das notícias coletadas...</p>}

      {status === "error" && (
        <div className="error-banner">
          Não foi possível gerar o resumo do dia agora. As demais seções continuam funcionando normalmente.
        </div>
      )}

      {status === "ok" && data && (
        <>
          <div className="status-line">
            <span className="dot" />
            Atualizado às {new Date(data.updatedAt).toLocaleTimeString("pt-BR")}
          </div>

          {data.images && data.images.length > 0 && (
            <div className="summary-images">
              {data.images.map((img, i) => (
                <a key={i} href={img.link} target="_blank" rel="noopener noreferrer" title={img.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.title} />
                </a>
              ))}
            </div>
          )}

          <div className="summary-sections">
            {data.narrative && (
              <div className="summary-narrative">
                <h2 className="summary-section-title">Briefing do dia</h2>
                <p className="summary-narrative-text">{data.narrative}</p>
              </div>
            )}
            {data.sections.map((section, i) => (
              <div className="summary-section" key={i}>
                <h2 className="summary-section-title">{section.heading}</h2>
                {section.intro && <p className="summary-intro">{section.intro}</p>}
                {section.bullets.length > 0 ? (
                  <ul className="summary-bullets">
                    {section.bullets.map((b, j) => (
                      <li key={j} className="summary-bullet">
                        <a href={b.link} target="_blank" rel="noopener noreferrer">
                          <span className="summary-bullet-text">{b.text}</span>
                          <span className="summary-bullet-source">{b.source}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="summary-empty">Sem destaques nesta categoria no momento.</p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </Layout>
  );
}
