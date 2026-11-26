# Entorno y configuración por fase

Tras la inspección inicial se creó un .env local. El 25 de noviembre de 2026 se confirmaron DATABASE_URL con SELECT 1 en Neon y DATOS_GOV_CLAVE_ID + DATOS_GOV_CLAVE_SECRETA con la consulta de identidad y una lectura de SECOP II, ambas HTTP 200. Se ignoran .env y variantes; el ejemplo es versionable y contiene asignaciones vacías. Validación futura Zod por capacidad en el servidor. Las variables vacías opcionales se tratan como ausentes, y se validan juntas las credenciales de OAuth. Mantener local, preview y producción aislados, con secretos únicamente del lado servidor.

| Variable | Uso y cuándo |
|---|---|
| DATABASE_URL | Requerida para consultas con DB. URL Postgres con pool de Neon y SSL, o PostgreSQL local para desarrollo. Fase 1 al probar conexión. |
| DATABASE_URL_UNPOOLED | Convención interna, condicional si las migraciones seleccionadas necesitan endpoint directo o credenciales DDL separadas. Sin necesidad para arrancar en vacío. |
| DATOS_GOV_CLAVE_ID, DATOS_GOV_CLAVE_SECRETA | Par opcional probado para autenticación HTTP Basic en HTTPS contra www.datos.gov.co. El portal público no necesita estas claves. |
| SOCRATA_APP_TOKEN | Opcional en fase 2; cabecera X-App-Token. Las pruebas de lectura funcionaron sin token. |
| AUTH_SECRET | Requerida si se activa Auth.js en fase 6; generar aleatoriamente en local. |
| AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET | Par requerido si se selecciona Google con Auth.js. Fase 6. |
| CRON_SECRET | Requerida si se expone ruta de sincronización invocada por Vercel Cron o Actions. Si Actions ejecuta el CLI directamente no hace falta esta ruta. Fase 7. |

## Configuraciones futuras

El piloto no requiere variables adicionales. Google queda diferido. Antes de publicar, confirmar con el usuario el inventario de variables, qué entorno las necesita y cualquier incorporación. No configurar despliegues automáticos antes de esa revisión. Cuando comience la prueba de conexión, Neon Free permite crear un proyecto sin tarjeta. Entrar a [Neon Console](https://console.neon.tech/), crear un proyecto Free, abrir Connect, habilitar pooling y guardar la cadena en `DATABASE_URL` en el archivo .env local. Si se confirma la necesidad de una conexión directa, obtenerla desactivando pooling en Connect y guardarla en `DATABASE_URL_UNPOOLED`. Alternativa gratuita de desarrollo: PostgreSQL local. En producción registrar la variable en el ámbito correspondiente del proveedor.

En fase 6, si se elige Google, crear proyecto en [Google Auth Platform](https://console.cloud.google.com/auth/overview), configurar consentimiento y usuarios de prueba, crear un cliente OAuth de aplicación web y registrar el callback exacto local y de producción. Con las rutas estándar de Auth.js, es `/api/auth/callback/google`. Guardar ID y secreto localmente y generar `AUTH_SECRET`. Usar identidad básica sin servicios facturables, confirmar requisitos de publicación y probar con usuarios autorizados. Alternativa a evaluar: otro proveedor OAuth gratuito compatible o diferir cuentas conservando el portal público. [Google OAuth](https://developers.google.com/identity/protocols/oauth2/web-server) · [Auth.js Google](https://authjs.dev/getting-started/providers/google).

Si se observan 429 recurrentes en fase 2, crear cuenta y una aplicación desde el perfil de Datos Abiertos y guardar el token como `SOCRATA_APP_TOKEN`. Alternativa gratuita: lotes menores y menor frecuencia sin token. [Socrata](https://dev.socrata.com/docs/app-tokens).

En fase 7, generar `CRON_SECRET` aleatoriamente en local si se elige una ruta HTTP. Configurarlo en Vercel y, si Actions la invoca, en Actions Secrets. La alternativa es el CLI del mismo proyecto en Linux con credenciales DB de escritura limitadas y sin endpoint público. Las credenciales se agregan al .env o a los gestores del proveedor, nunca al chat.

## Comprobación local de la fase 1

Ejecutar `npm run db:check` con Node 22 para verificar Neon con Drizzle mediante una consulta de solo lectura. El adaptador actual usa HTTP de Neon. Para usar un servidor PostgreSQL local en tiempo de ejecución habrá que incorporar el adaptador TCP correspondiente. La aplicación genera las páginas públicas iniciales sin conexión.
