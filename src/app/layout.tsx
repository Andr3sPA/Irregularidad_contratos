import type { Metadata } from "next";
import Link from "next/link";
import { publicSections } from "@/lib/public-sections";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Contratación Pública Colombia", template: "%s | Contratación Pública Colombia" },
  description: "Portal ciudadano de consulta y seguimiento de la contratación pública colombiana.",
};

const links = [...publicSections, { path: "/metodologia", title: "Metodología" }, { path: "/fuentes", title: "Fuentes" }];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO">
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">Saltar al contenido</a>
        <header className="border-b border-slate-300 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
            <Link href="/" className="font-semibold tracking-tight">Contratación Pública Colombia</Link>
            <nav aria-label="Principal" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              {links.map(({ path, title }) => <Link key={path} href={path} className="hover:underline">{title}</Link>)}
            </nav>
          </div>
        </header>
        <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">{children}</main>
        <footer className="border-t border-slate-300">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-sm text-slate-700 sm:px-8">
            <span>Portal ciudadano de consulta pública</span>
            <Link href="/fuentes" className="underline">Fuentes oficiales</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
