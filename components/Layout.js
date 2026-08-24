import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

const APP_NAME = "Feed de Notícias - Relações Internacionais";

const TABS = [
  { href: "/", label: "Levantamento" },
  { href: "/brasil", label: "Seção Brasil" },
  { href: "/resumo", label: "Resumo do Dia" },
  { href: "/cambio", label: "Câmbio" },
];

export default function Layout({ children }) {
  const router = useRouter();
  const dateline = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="app-shell">
      <Head>
        <title>{APP_NAME}</title>
      </Head>
      <header className="masthead">
        <div className="masthead-top">
          <div className="masthead-title">
            <span className="seal">◆</span> {APP_NAME}
          </div>
          <div className="masthead-dateline">{dateline}</div>
        </div>
        <nav className="tabs">
          {TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`tab ${router.pathname === tab.href ? "active" : ""}`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="content">{children}</main>
      <footer className="foot">
        Uso profissional — feeds RSS ao vivo, sem redes sociais como fonte primária.
      </footer>
    </div>
  );
}
