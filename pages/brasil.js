import Layout from "../components/Layout";
import NewsCard from "../components/NewsCard";
import FilterBar from "../components/FilterBar";
import { useNewsFeed, useFilters } from "../lib/useNewsFeed";

export default function Brasil() {
  const { items, failedSources, updatedAt, status } = useNewsFeed();
  // Seção Brasil filtra por CONTEÚDO (menciona Brasil), não pela origem da
  // fonte — assim notícias sobre o Brasil publicadas por veículos
  // internacionais também aparecem aqui, e notícias de fontes brasileiras
  // que na verdade tratam de outros países ficam de fora.
  const brazilItems = items.filter((it) => it.brazilRelated);
  const filters = useFilters(brazilItems);

  return (
    <Layout>
      <h1 className="section-heading">Seção Brasil</h1>

      <div className="status-line">
        <span className={`dot ${status === "error" ? "warn" : ""}`} />
        {status === "ok" && `Atualizado ${updatedAt ? new Date(updatedAt).toLocaleTimeString("pt-BR") : ""}`}
      </div>

      {failedSources && failedSources.length > 0 && (
        <div className="error-banner">
          Fonte(s) indisponível(is): {failedSources.map((f) => f.sourceName).join(", ")}.
        </div>
      )}

      <FilterBar filters={filters} showRegion={false} />

      <div className="grid">
        {filters.filtered.map((item) => (
          <NewsCard key={item.id} item={item} />
        ))}
      </div>
    </Layout>
  );
}
