# Ejecutar Eduplanes en tu computadora

Se requiere Node.js 24. Instala las dependencias con `npm ci`. Para configurar OpenAI, copia `.env.example` a `.env` y abre `.env` en un editor para sustituir el texto de ejemplo por tu clave. No compartas la clave ni la incluyas en Git. Puedes configurar `OPENAI_MODEL` si necesitas elegir un modelo disponible en tu cuenta.

Inicia Eduplanes con `npm run server` y abre http://127.0.0.1:8001. El servidor carga `.env` si existe; sin él puedes editar, respaldar y exportar, pero las sugerencias de IA necesitan una clave y conexión. Si ya configuraste una variable de entorno en la terminal, esta tiene prioridad.

Para probar la conexión real, escribe datos de ejemplo que no identifiquen a estudiantes y pulsa «Pedir sugerencias de IA». Revisa el contexto antes de confirmar. Esta solicitud usa tu cuenta de OpenAI y puede generar un cargo. Una clave válida por sí sola no garantiza acceso al modelo o saldo disponible.

`npm test` construye la aplicación y ejecuta las pruebas automatizadas sin una clave real. La prueba de navegador requiere Google Chrome en su ubicación habitual de macOS y `unzip`. Después de la primera carga completa, puedes editar, restaurar respaldos y exportar sin conexión.
