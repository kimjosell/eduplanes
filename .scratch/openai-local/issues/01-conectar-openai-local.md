# 01: Conectar OpenAI para pruebas locales

**What to build:** La persona configura su propia clave en un archivo local y puede iniciar Eduplanes para pedir sugerencias de IA desde su computadora, siguiendo instrucciones claras y sin exponer la clave.

**Blocked by:** None (can start immediately).

**Status:** ready-for-human

- [x] El servidor carga la configuración local al iniciarse sin sobrescribir un archivo existente ni requerir que la clave se comparta en el chat.
- [x] Git ignora el archivo local de secretos y la clave no aparece en la interfaz, respuestas ni registros.
- [x] Una prueba automática verifica el inicio y la solicitud usando una clave ficticia y un proveedor simulado, sin llamadas reales ni cargos.
- [x] Sin clave o ante un error del proveedor, la aplicación informa del fallo y el trabajo local sigue disponible.
- [x] Las instrucciones describen la configuración, el arranque y la prueba real con datos de ejemplo, incluido su posible costo.
- [x] La confirmación del contexto, la revisión por la docente y el trabajo sin conexión se conservan.
- [ ] Una vez configurada la clave por la persona, se puede comprobar manualmente la solicitud real; registrar el resultado solo si se ejecuta.
