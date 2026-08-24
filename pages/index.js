import Layout from "../components/Layout";
import NewsCard from "../components/NewsCard";
import FilterBar from "../components/FilterBar";
import { useNewsFeed, useFilters } from "../lib/useNewsFeed";

export default function Home() {
  const { items, failedSources, updatedAt, status } = useNewsFeed();
  const filters = useFilters(items);

  return (
    <Layout>
      <h1 className="section-heading">Levantamento — feed geral ({items.length} notícias)</h1>

      <div className="status-line">
        <span className={`dot ${status === "error" ? "warn" : ""}`} />
        {status === "loading" && "Carregando fontes..."}
        {status === "ok" && `Atualizado ${updatedAt ? new Date(updatedAt).toLocaleTimeString("pt-BR") : ""} · atualização automática a cada 3 min`}
        {status === "error" && "Falha ao carregar o agregador. Tentando novamente..."}
      </div>

      {failedSources && failedSources.length > 0 && (
        <div className="error-banner">
          Fonte(s) indisponível(is) no momento: {failedSources.map((f) => f.sourceName).join(", ")}. As demais fontes continuam ativas.
        </div>
      )}

      <FilterBar filters={filters} />

      <div className="grid">
        {filters.filtered.map((item) => (
          <NewsCard key={item.id} item={item} />
        ))}
      </div>

      {status === "ok" && filters.filtered.length === 0 && (
        <p>Nenhuma notícia encontrada para os filtros selecionados.</p>
      )}
    </Layout>
  );
}
