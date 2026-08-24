import { useEffect, useMemo, useState } from "react";

const POLL_INTERVAL_MS = 3 * 60 * 1000; // 3 minutos — "near real-time" sem sobrecarregar as fontes

export function useNewsFeed() {
  const [data, setData] = useState({ items: [], failedSources: [], updatedAt: null });
  const [status, setStatus] = useState("loading"); // loading | ok | error

  async function load() {
    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error("status " + res.status);
      const json = await res.json();
      setData(json);
      setStatus("ok");
    } catch (err) {
      setStatus("error");
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return { ...data, status, reload: load };
}

export function useFilters(items) {
  const [region, setRegion] = useState("todas");
  const [theme, setTheme] = useState("todos");
  const [spectrum, setSpectrum] = useState("todos");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (region !== "todas" && it.region !== region) return false;
      if (theme !== "todos" && !it.themes.includes(theme)) return false;
      if (spectrum !== "todos" && it.spectrum !== spectrum) return false;
      if (query && !`${it.title} ${it.summary}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [items, region, theme, spectrum, query]);

  return { region, setRegion, theme, setTheme, spectrum, setSpectrum, query, setQuery, filtered };
}
