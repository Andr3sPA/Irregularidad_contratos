# Contratación Pública Colombia

Portal público para consultar registros del SECOP y, en fases posteriores, explorar señales de riesgo con evidencia verificable.

## Desarrollo local

Usa Node.js 22. La versión probada figura en .nvmrc.

```sh
npm ci
npm run dev
```

Abre http://localhost:3000. La fase 1 contiene las rutas públicas y sus estados vacíos. La primera importación corresponde a la fase 2.

## Calidad

```sh
npm run test
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright usa el build de producción. La comprobación opcional de Neon es `npm run db:check` con `DATABASE_URL` en .env. Consulta [la configuración de entorno](docs/ENVIRONMENT.md) y [el plan maestro](PLAN.md).
