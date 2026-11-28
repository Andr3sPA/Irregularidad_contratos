import { dateLabel } from "@/lib/public-contract";
import type { TerritorialCoverage } from "@/repositories/coverage";

const integer = new Intl.NumberFormat("es-CO");

export function TerritorialCoverageList({ rows }: { rows?: TerritorialCoverage }) {
  if (!rows) return <p>La cobertura no está disponible en este momento.</p>;
  if (!rows.length) return <p>Aún no hay contratos SECOP II cargados.</p>;

  return (
    <>
      <p>Muestra parcial de SECOP II por sede registrada de la entidad. Las fechas indican la primera y la última firma cargadas.</p>
      <ul className="mt-2 space-y-1">
        {rows.map(({ department, total, first, last }) => (
          <li key={department}>
            <strong>{department}</strong> · {integer.format(total)} {total === 1 ? "contrato" : "contratos"}
            {first && last ? ` · Firmas del ${dateLabel(first)} al ${dateLabel(last)}.` : ""}
          </li>
        ))}
      </ul>
    </>
  );
}
