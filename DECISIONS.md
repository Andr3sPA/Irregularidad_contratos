# Decisiones técnicas

Propuestas del 25 de noviembre de 2026, sujetas a aprobación del plan.

| ID | Decisión | Motivo |
|---|---|---|
| D-01 | Next.js único y PostgreSQL portable | Compartir modelos y validación con un despliegue, y conservar opción de cambiar hosting y DB. |
| D-02 | SECOP II primero; Antioquia, enero 2026, 5.000 contratos | Validar costo, forma de datos y cobertura antes de ampliar. |
| D-03 | Ingesta desacoplada de las lecturas web | Resiliencia y control de cuotas con último corte disponible. |
| D-04 | Huellas y evidencia mínima, lista de campos permitidos | Auditoría, privacidad y consumo acotado. |
| D-05 | Señales deterministas y versionadas por cohorte | Reproducibilidad y revisión contextual. |
| D-06 | Credenciales por capacidad y cuentas posteriores | Mantener accesible el portal y permitir pruebas locales. |
| D-07 | Vercel Hobby condicionado a elegibilidad | Cumplir presupuesto y términos. Evaluar alojamiento alternativo si cambia la finalidad. |

## Fase 1

- D-08. Fijar Node.js 22 en el proyecto y en el futuro entorno Vercel. Versionar el lockfile y validar en Windows.
- D-09. Mantener las páginas públicas estáticas durante el esqueleto. El cliente Drizzle/Neon se inicializa al ejecutar una consulta; las rutas actuales funcionan con los estados vacíos.
- D-10. Empezar con componentes locales y Tailwind. Incorporar componentes shadcn/ui cuando los filtros o controles interactivos los requieran.
