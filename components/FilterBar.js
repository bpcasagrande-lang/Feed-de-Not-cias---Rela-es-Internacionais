import { THEMES, THEME_LABEL, SPECTRUM, SPECTRUM_LABEL } from "../lib/sources";

export default function FilterBar({ filters, showRegion = true }) {
  const { region, setRegion, theme, setTheme, spectrum, setSpectrum, query, setQuery } = filters;

  return (
    <div className="toolbar">
      {showRegion && (
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="todas">Todas as regiões</option>
          <option value="brasil">Brasil</option>
          <option value="internacional">Internacional</option>
        </select>
      )}
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="todos">Todos os temas</option>
        {THEMES.map((t) => (
          <option key={t} value={t}>{THEME_LABEL[t]}</option>
        ))}
      </select>
      <select value={spectrum} onChange={(e) => setSpectrum(e.target.value)}>
        <option value="todos">Todo o espectro</option>
        {Object.values(SPECTRUM).map((s) => (
          <option key={s} value={s}>{SPECTRUM_LABEL[s]}</option>
        ))}
      </select>
      <input
        type="text"
        placeholder="Buscar por palavra-chave..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
}
