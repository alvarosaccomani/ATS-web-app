# 6. Catálogo, Configuración y Mantenimiento de Apps

La administración de aplicaciones (`ApplicationsTabComponent`) permite registrar nuevas aplicaciones en el ecosistema ATS, configurar sus parámetros de entorno, asignar responsables técnicos y planificar ventanas de mantenimiento y copias de seguridad.

---

## 1. Catálogo General de Aplicaciones

- **Ruta de Acceso**: `/user/backoffice-suite/applications`
- **Modos de Vista**: `list` (catálogo en grilla/tabla), `create` (formulario de alta), `edit` (formulario de edición).

### Campos del Formulario de Aplicación (`appForm`)
1. **Código (`app_cod`)**: Sigla mnemónica única en mayúsculas (ej. `ERP`, `CRM`, `LOGIS`).
2. **Nombre (`app_name`)**: Nombre descriptivo de la solución comercial.
3. **Tipo de Aplicación (`tapp_uuid`)**: Selector alimentado por `TypeApplicationsService`.
4. **Base de Datos (`app_dbname`)**: Nombre o identificador de base de datos dedicada.
5. **URL de Acceso (`app_url`)**: Enlace base donde se encuentra desplegado el satélite.
6. **Tipos de Suscriptores Permitidos (`app_allowedsubscribertypes`)**: Lista separada por comas (`COMPANY`, `USER`).
7. **Switches de Estado**:
   - `app_active`: Determina si la aplicación está activa globalmente.
   - `app_hasaccess`: Concede acceso predeterminado de visibilidad en el launcher.

---

## 2. Gestión de Responsables y Planes Asociados

- **Responsables de Aplicación (`application-responsibles`)**: Asignación de usuarios técnicos y roles con autoridad para gestionar y actualizar la app.
- **Planes Comerciales (`plans.service`)**: Definición de niveles de suscripción vinculados a la app (código de plan, costo, moneda, periodicidad y límites de recursos).

---

## 3. Configuración y Mantenimiento Avanzado

A través de las acciones directas de cada aplicación, los administradores acceden a dos vistas especializadas:

### 3.1. Parámetros de Entorno (`/user/backoffice-suite/application-settings/:app_uuid`)
- Gestionado por `ApplicationSettingsTabComponent`.
- Permite definir claves y valores de configuración (*key-value settings*) que el satélite consume dinámicamente mediante la API de ATS.

### 3.2. Mantenimiento y Backups (`/user/backoffice-suite/application-maintenance/:app_uuid`)
- Gestionado por `ApplicationMaintenanceTabComponent`.
- **Ventanas de Mantenimiento (`application-maintenances`)**: Programación de cortes planificados, motivo del mantenimiento y mensaje público para los usuarios finales.
- **Respaldos de Datos (`application-backups`)**: Historial de copias de seguridad generadas, tamaño de archivo, estado de integridad y opción de descarga de snapshot.
