import Link from "next/link";

const approaches = [
  { href: "/entidades", title: "Revisar una alcaldía o entidad", description: "Consulta cuántos contratos aparecen en el piloto y cómo se distribuyen por modalidad." },
  { href: "/proveedores", title: "Seguir un proveedor", description: "Busca por código SECOP y revisa las entidades y contratos vinculados en la muestra." },
  { href: "/riesgos", title: "Comprobar una señal", description: "Revisa el criterio, los eventos registrados y su fuente antes de sacar conclusiones." },
];

export default function HomePage() {
  return (
    <div className="front-page">
      <section className="front-cover" aria-labelledby="front-title">
        <div className="front-copy">
          <p className="editorial-label">Consulta de contratación pública · Colombia</p>
          <h1 id="front-title">Busca un contrato público</h1>
          <p className="front-intro">Consulta qué contrató una entidad, con quién y qué cambios fueron registrados en SECOP II.</p>
          <form action="/contratos" className="front-search">
            <label htmlFor="home-search">Buscar por número, entidad u objeto</label>
            <div>
              <input id="home-search" name="q" maxLength={120} placeholder="Ej. mantenimiento vial" />
              <button type="submit">Buscar</button>
            </div>
          </form>
          <div className="front-actions">
            <Link href="/contratos">Consultar contratos</Link>
            <Link href="/riesgos">Explorar señales de riesgo</Link>
          </div>
        </div>
        <aside className="front-scope" aria-labelledby="pilot-coverage">
          <h2 id="pilot-coverage">Qué datos hay</h2>
          <dl>
            <div><dt>Fuente</dt><dd>SECOP II</dd></div>
            <div><dt>Sede de las entidades</dt><dd>Antioquia</dd></div>
            <div><dt>Periodo del piloto</dt><dd>Enero de 2026 · cobertura parcial</dd></div>
          </dl>
          <Link href="/estadisticas">Ver cifras y fechas de la muestra →</Link>
          <Link href="/fuentes">Consultar las fuentes →</Link>
        </aside>
      </section>
      <section aria-labelledby="explore-title" className="front-guide">
        <h2 id="explore-title">¿Qué quieres comprobar?</h2>
        <ul>
          {approaches.map(({ href, title, description }) => (
            <li key={href}>
              <Link href={href}>{title} <span aria-hidden="true">→</span></Link>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
