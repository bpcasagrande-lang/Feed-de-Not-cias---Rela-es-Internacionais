import { useState } from "react";
import { SPECTRUM_LABEL } from "../lib/sources";
import { SPECTRUM_COLOR } from "../lib/spectrumColors";

function timeAgo(iso) {
  if (!iso) return "data desconhecida";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "agora mesmo";
  if (mins < 60) return `há ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days}d`;
}

// Ícones de fallback (SVG inline, sem dependência externa) exibidos quando a
// notícia não tem imagem própria ou a imagem falha ao carregar. Globo para
// conteúdo internacional, contorno estilizado do mapa do Brasil para nacional.
function GlobeIcon() {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="32" cy="32" r="24" />
      <ellipse cx="32" cy="32" rx="10" ry="24" />
      <line x1="8" y1="32" x2="56" y2="32" />
      <path d="M12 20 Q32 28 52 20" />
      <path d="M12 44 Q32 36 52 44" />
    </svg>
  );
}

function BrazilMapIcon() {
  // Ícone estilizado da bandeira do Brasil (losango + círculo), no mesmo
  // estilo minimalista de linha usado no globo — mais legível e reconhecível
  // que um contorno de mapa desenhado à mão livre.
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="6" y="14" width="52" height="36" rx="3" />
      <path d="M32 18 L54 32 L32 46 L10 32 Z" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="9" />
    </svg>
  );
}

export default function NewsCard({ item }) {
  const color = SPECTRUM_COLOR[item.spectrum] || "#6b6250";
  // Algumas URLs de imagem vêm do RSS mas falham ao carregar (link quebrado,
  // bloqueio de hotlink, etc.) — nesse caso caímos no mesmo aviso do "sem
  // imagem", em vez de deixar o navegador mostrar um ícone de imagem quebrada.
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = item.image && !imageFailed;

  return (
    <a
      className="card"
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      title={item.spectrumBasis}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="card-thumb"
          src={item.image}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="card-thumb placeholder">
          {item.brazilRelated ? <BrazilMapIcon /> : <GlobeIcon />}
        </div>
      )}
      <div className="card-body">
        <div className="card-meta">
          <span>{item.source} · {timeAgo(item.publishedAt)}</span>
          <span className="badge" style={{ color }}>
            {SPECTRUM_LABEL[item.spectrum]}
          </span>
        </div>
        <h3 className="card-title">{item.title}</h3>
        <p className="card-summary">{item.summary}</p>
        <div className="card-themes">
          {item.themes.slice(0, 3).map((t) => (
            <span key={t} className="chip">{t.replace("-", " ")}</span>
          ))}
        </div>
      </div>
    </a>
  );
}
