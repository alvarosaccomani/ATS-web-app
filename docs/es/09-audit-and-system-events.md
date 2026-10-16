# 9. Auditoría, Logs y Eventos en Tiempo Real

El módulo de **Auditoría y Telemetría** (`AuditTabComponent`) proporciona visibilidad integral sobre los accesos de usuarios, la seguridad perimetral y los eventos del sistema con streaming en vivo mediante WebSockets.

---

## 1. Acceso y Estructura del Módulo

- **Ruta de Acceso**: `/user/backoffice-suite/audit`
- **Secciones Principales**:
  - **Administración de Cuentas de Usuario**: Nómina global, edición de perfiles y estados de activación.
  - **Bitácora de Autenticación (`UserAuthLogItem`)**: Registro de ingresos y sesiones.
  - **Eventos del Sistema (`SystemEventItem`)**: Telemetría operativa y alertas de microservicios.

---

## 2. Registro de Accesos y Autenticaciones (`UserAuthLogItem`)

Al activar la pestaña **`Logs de Autenticación`** (`activeLogsTab = 'auth'`), se despliega la tabla auditada por `UserAuthLogsService`:
- **Usuario e Identidad**: Nombre de usuario (`nick`) y dirección de correo.
- **Dirección IP de Origen**: IP pública o interna desde donde se originó el intento de acceso.
- **User-Agent / Navegador**: Firma del navegador y sistema operativo cliente.
- **Resultado de Autenticación**: Badges de estado (`SUCCESS` en verde, `FAILED` en rojo).
- **Estampa Temporal**: Fecha y hora con precisión de milisegundos.
- **Paginación Independiente**: Controles de página (`authLogsPage`, `authLogsPerPage`, `authLogsTotal`).

---

## 3. Bitácora de Eventos del Sistema (`SystemEventItem`)

Al conmutar a **`Eventos del Sistema`** (`activeLogsTab = 'system'`), gobernado por `SystemEventsService`:
- **Tipo de Evento**: Clasificación del suceso (ej. `APP_PROVISIONED`, `TENANT_CREATED`, `BACKUP_COMPLETED`, `SSO_EXCHANGE`).
- **Nivel de Severidad**: Categorías de criticidad (`INFO`, `WARNING`, `ERROR`, `CRITICAL`).
- **Módulo Originario**: Microservicio o componente que emitió el evento.
- **Carga Útil (Payload)**: Detalle en formato JSON con los identificadores involucrados.
- **Paginación Dedicada**: Controles propios (`systemEventsPage`, `systemEventsTotal`).

---

## 4. Telemetría en Tiempo Real (WebSockets)

- `AuditTabComponent` mantiene conexiones persistentes vía `SocketService`.
- Cada vez que un usuario intenta autenticarse o se produce una anomalía en un satélite, el backend emite un mensaje WebSocket que inserta la nueva entrada en la parte superior de la tabla correspondiente sin recargar la pantalla.
