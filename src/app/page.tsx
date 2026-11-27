import Image from "next/image";
import Link from "next/link";
import { publicSections } from "@/lib/public-sections";

export default function HomePage() {
  return (
    <div className="front-page">
      <section className="front-cover" aria-labelledby="front-title">
        <div className="front-copy">
          <p className="editorial-label">Contratación pública de Colombia</p>
          <h1 id="front-title">El contrato tiene <em>historia.</em></h1>
          <p className="front-intro">Sigue el rastro de lo que se contrata con recursos públicos. Consulta quién contrató, qué se pactó y qué cambios quedaron registrados.</p>
          <form action="/contratos" className="front-search">
            <label htmlFor="home-search">Buscar por número, entidad u objeto</label>
            <div>
              <input id="home-search" name="q" maxLength={120} placeholder="Ej. mantenimiento vial" />
              <button type="submit">Buscar <span aria-hidden="true">↗</span></button>
            </div>
          </form>
          <div className="front-actions">
            <Link href="/contratos">Consultar contratos</Link>
            <Link href="/riesgos">Explorar señales de riesgo <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <figure className="front-photo">
          <Image
            src="/images/obra-vial-andina.webp" alt="Escena ilustrativa de una obra vial en un poblado andino"
            width={1280} height={960} sizes="(max-width: 820px) 100vw, 52vw" preload
          />
          <figcaption>Obra vial en paisaje andino · Imagen ilustrativa generada</figcaption>
        </figure>
      </section>

      <section aria-labelledby="pilot-coverage" className="pilot-strip">
        <h2 id="pilot-coverage">El alcance del piloto</h2>
        <p>Entidades con sede en <strong>Antioquia</strong>. Cobertura parcial de contratos firmados en enero de 2026.</p>
        <Link href="/fuentes">Ver fuentes y cobertura <span aria-hidden="true">↗</span></Link>
      </section>

      <section aria-labelledby="explore-title" className="front-index">
        <div>
          <p className="editorial-label">Guía de consulta</p>
          <h2 id="explore-title">Del registro<br />a la evidencia</h2>
          <p>Una señal de riesgo orienta la revisión. La evidencia está en el registro y su expediente oficial.</p>
          <Link href="/metodologia" className="underline underline-offset-4">Cómo se calculan las señales</Link>
        </div>
        <ul>
          {publicSections.slice(1).map(({ path, title, description }) => (
            <li key={path}>
              <Link href={path}>
                <span className="front-index-title">{title}</span>
                <span>{description}</span>
                <span className="front-index-arrow" aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
