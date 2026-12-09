# Conectar OpenAI para pruebas locales

Status: ready-for-agent

## Problem Statement

La persona que desarrolla Eduplanes quiere probar sugerencias de IA desde su propia computadora con su clave de OpenAI. La aplicación ya usa OpenAI en el servidor, pero el arranque actual no carga una configuración local y el archivo de secretos no está excluido de Git. Las instrucciones de arranque existentes describen otro proveedor.

## Solution

Permitir configurar la clave una vez en un archivo local excluido de Git y cargarla al iniciar el servidor. Documentar cómo prepararlo y probar el recorrido de sugerencias de IA. Usar pruebas automáticas con una credencial ficticia y un servicio simulado; la comprobación real se realizará con datos de ejemplo una vez que la persona configure su clave.

## User Stories

1. Como desarrolladora, quiero configurar mi propia clave localmente, para probar sugerencias de IA en mi computadora.
2. Como desarrolladora, quiero introducir la clave directamente en un archivo local, para no compartirla en una conversación.
3. Como desarrolladora, quiero que Git ignore el archivo de la clave, para evitar incluirlo accidentalmente en cambios del proyecto.
4. Como desarrolladora, quiero que el servidor cargue la configuración al iniciarse, para no tener que escribir la clave en cada sesión de terminal.
5. Como desarrolladora, quiero instrucciones claras de configuración y arranque, para probar Eduplanes por mi cuenta.
6. Como desarrolladora, quiero probar una solicitud real con datos de ejemplo, para comprobar que mi cuenta y configuración funcionan.
7. Como desarrolladora, quiero saber que una solicitud real puede generar cargos, para decidir cuándo ejecutarla.
8. Como docente, quiero recibir sugerencias de IA revisables, para decidir si las acepto, edito o rechazo.
9. Como docente, quiero que la aplicación siga funcionando si la IA no está configurada o no está disponible, para editar y exportar mi registro.
10. Como desarrolladora, quiero ejecutar pruebas sin una clave real ni cargos, para verificar la configuración de forma repetible.
11. Como desarrolladora, quiero que los errores no revelen mi clave, para mantenerla privada.
12. Como docente, quiero confirmar el contexto antes de enviarlo a la IA, para evitar enviar datos que identifiquen directamente a estudiantes.

## Implementation Decisions

- La configuración se limita al desarrollo local. La clave se introduce manualmente en un archivo de entorno local ignorado por Git; no se solicita ni se almacena en el chat.
- El servidor carga la clave al iniciarse y utiliza la integración OpenAI existente. La clave permanece en el servidor y no se expone a la interfaz, respuestas, registros ni archivos compartidos.
- Conservar el flujo actual de confirmación del contexto y revisión por la docente, el borrador local y la edición y exportación sin conexión.
- El arranque y las pruebas automatizadas deben funcionar sin una clave real; si la IA no está configurada o falla, informar sin revelar secretos ni impedir el trabajo local.
- Actualizar las instrucciones de instalación, configuración y arranque para describir el proveedor realmente utilizado. Indicar que la prueba real puede generar un cargo.
- No sobrescribir una configuración local existente ni registrar una clave real en el repositorio o en pruebas.

## Testing Decisions

- Las pruebas deben verificar el comportamiento observable, no los detalles internos. Priorizar el inicio del servidor y el recorrido de solicitud como frontera de integración, reutilizando las pruebas existentes del servidor y navegador.
- Usar únicamente una clave ficticia y simular el proveedor para verificar que la configuración local llega al servidor sin llamadas reales ni cargos.
- Verificar que el archivo local esté ignorado por Git, que no se exponga la clave y que la aplicación se comporte adecuadamente si no hay clave o el proveedor falla.
- Tras la implementación, la persona configura su clave fuera del chat y comprueba manualmente una solicitud real desde la aplicación con datos de ejemplo. No afirmar que esa prueba pasó hasta ejecutarla.

## Out of Scope

- Despliegue público, gestión de secretos en producción, cuentas, facturación o cambio de proveedor.
- Incorporar la clave en la interfaz, almacenar claves en el repositorio o enviar información que identifique directamente a estudiantes.
- Rediseñar el flujo de sugerencias o cambiar las reglas de aprobación docente.

## Further Notes

La elección y disponibilidad del modelo dependen de la configuración y cuenta utilizada. La comprobación manual real requiere una clave proporcionada directamente por la persona y puede tener un costo.
