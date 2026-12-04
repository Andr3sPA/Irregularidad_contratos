import type { Metadata } from "next";
import Link from "next/link";
import { publicSections } from "@/lib/public-sections";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Rastro Público | Contratación en Colombia", template: "%s | Rastro Público" },
  description: "Consulta ciudadana de contratos, cambios y señales verificables en la contratación pública de Colombia.",
};

const links = [...publicSections, { path: "/metodologia", title: "Metodología" }, { path: "/fuentes", title: "Fuentes" }];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO">
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">Saltar al contenido</a>
        <header className="site-masthead">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="masthead-top">
              <Link href="/" className="masthead-brand">Rastro <em>Público</em></Link>
              <span className="masthead-context">Colombia <span aria-hidden="true">/</span> Datos SECOP</span>
            </div>
            <nav aria-label="Principal" className="masthead-nav">
              {links.map(({ path, title }) => (
                <Link key={path} href={path} prefetch={path === "/metodologia" || path === "/fuentes" ? undefined : false}>
                  {title}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">{children}</main>
        <footer className="site-footer">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-6 sm:px-8">
            <Link href="/" className="masthead-brand">Rastro <em>Público</em></Link>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href="/metodologia" className="underline underline-offset-4">Metodología</Link>
              <Link href="/fuentes" className="underline underline-offset-4">Fuentes oficiales</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
