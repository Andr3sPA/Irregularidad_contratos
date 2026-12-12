import { parseArgs } from "node:util";
import { z } from "zod";

const decimal = z.string().regex(/^\d+(\.\d{1,9})?$/);

function units(value) {
  const [whole, fraction = ""] = decimal.parse(value).split(".");
  return BigInt(whole + fraction.padEnd(9, "0"));
}

function evaluate(used, limit, reserve) {
  const recorded = units(used);
  const maximum = units(limit);
  const required = units(reserve);
  if (maximum === 0n || required === 0n) throw new Error("El límite y la reserva deben ser positivos.");
  return { uso: used, limite: limit, reserva: reserve, suficiente: maximum - recorded >= required };
}

try {
  const { values } = parseArgs({
    options: {
      desde: { type: "string" },
      hasta: { type: "string" },
      "almacenamiento-usado-gb": { type: "string" },
      "almacenamiento-limite-gb": { type: "string" },
      "almacenamiento-reserva-gb": { type: "string" },
      "computo-usado-cu-h": { type: "string" },
      "computo-limite-cu-h": { type: "string" },
      "computo-reserva-cu-h": { type: "string" },
    },
  });
  const desde = z.iso.date().parse(values.desde);
  const hastaExcluido = z.iso.date().parse(values.hasta);
  if (desde >= hastaExcluido) throw new Error("El fin del periodo debe ser posterior al inicio.");

  const almacenamientoGb = evaluate(values["almacenamiento-usado-gb"], values["almacenamiento-limite-gb"], values["almacenamiento-reserva-gb"]);
  const computoCuHoras = evaluate(values["computo-usado-cu-h"], values["computo-limite-cu-h"], values["computo-reserva-cu-h"]);
  const margenSuficiente = almacenamientoGb.suficiente && computoCuHoras.suficiente;
  console.log(JSON.stringify({ desde, hastaExcluido, almacenamientoGb, computoCuHoras, margenSuficiente }));
  if (!margenSuficiente) process.exitCode = 2;
} catch (error) {
  console.error(error instanceof z.ZodError
    ? "Indica las fechas y los seis valores decimales de la consola de Neon. Consulta docs/DATABASE.md."
    : error.message);
  process.exitCode = 1;
}
