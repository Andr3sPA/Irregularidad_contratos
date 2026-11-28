import Link from "next/link";
import { dateLabel } from "@/lib/public-contract";
import type { TerritorialCoverage } from "@/repositories/coverage";

const integer = new Intl.NumberFormat("es-CO");

export function TerritorialCoverageList({ rows }: { rows?: TerritorialCoverage }) {
  if (!rows) return <p>La cobertura no está disponible en este momento.</p>;
  if (!rows.length) return <p>Aún no hay contratos SECOP II cargados.</p>;

  return (
    <>
      <p>Muestra parcial de SECOP II por sede registrada de la entidad. El rango va de la primera a la última firma cargada. La presencia de contratos por día describe la muestra.</p>
      <ul className="mt-2 space-y-1">
        {rows.map(({ department, total, first, last, observedDays, calendarDays }) => (
          <li key={department}>
            <strong>
              {first && last ? (
                <Link
                  prefetch={false}
                  className="underline underline-offset-2"
                  href={"/contratos?" + new URLSearchParams({
                    departamentoExacto: department, desde: first.slice(0, 10), hasta: last.slice(0, 10),
                  })}
                >
                  {department}
                </Link>
              ) : department}
            </strong> · {integer.format(total)} {total === 1 ? "contrato" : "contratos"}
            {first && last ? ` · Firmas del ${dateLabel(first)} al ${dateLabel(last)}.` : ""}
            {first && last && (
              <span className="block text-sm text-slate-700">
                {integer.format(observedDays)} de {integer.format(calendarDays)} días del rango con contratos cargados.
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
