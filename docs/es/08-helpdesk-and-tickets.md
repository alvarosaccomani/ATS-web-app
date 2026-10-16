# 8. Mesa de Ayuda y Tickets de Soporte

El módulo de **Mesa de Ayuda** (`TicketsTabComponent`) centraliza la gestión de incidentes, consultas operativas y solicitudes técnicas generadas por los usuarios, con sincronización de eventos en tiempo real mediante WebSockets.

---

## 1. Acceso y Modos de Vista

- **Ruta de Acceso**: `/user/backoffice-suite/tickets`
- **Modos de Vista**:
  - `list`: Bandeja de entrada de tickets con filtros y paginación.
  - `create`: Asistente para apertura de nuevos incidentes.

---

## 2. Bandeja de Tickets y Filtros Reactivos

### 2.1. Filtros de Búsqueda
- **Estado (`selectedStatus`)**: Permite filtrar tickets abiertos, en progreso, resueltos o cerrados.
- **Tipo de Requerimiento (`selectedType`)**: Clasifica entre incidente, consulta o solicitud de mejora.
- **Aplicación Afectada (`selectedAppUuid`)**: Filtra tickets asociados a un satélite puntual.

### 2.2. Paginación y Resumen
- Controles de navegación de página (`page`, `perPage`, `totalPages`).
- Indicador textual de cantidad de registros (`showingFrom`, `showingTo`, `total`).

---

## 3. Apertura de Nuevos Tickets (`createForm`)

Al alternar a la vista de creación, el usuario completa el formulario reactivo:

1. **Título del Requerimiento**: Resumen concreto del problema o consulta.
2. **Aplicación Destino**: Selector de la app donde se manifiesta el inconveniente.
3. **Prioridad y Severidad**: Nivel de urgencia para el equipo de soporte.
4. **Descripción Detallada**: Cuerpo del ticket con formato de texto explicativo.
5. **Adjuntos Multimedia (`createBase64Images`)**:
   - Selector de archivos gráficos con conversión automática a Base64.
   - Galería de miniaturas con botón de eliminación individual y modal de previsualización en pantalla completa (`activePreviewImage`).

---

## 4. Colaboración en Tiempo Real (WebSockets)

- El componente se suscribe al servicio `SocketService` (`socketSubs`).
- Cuando un agente de soporte responde o actualiza el estado de un ticket, la tabla de incidentes se refresca de inmediato sin requerir recarga de la página web.
- Se complementa con el widget flotante global `SupportWidgetComponent`, permitiendo disparar consultas rápidas desde cualquier sección de la plataforma.
