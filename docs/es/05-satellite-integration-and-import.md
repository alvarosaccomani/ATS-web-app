# 5. Integración e Importación Satélite

El subsistema de **Integración Satélite** permite descubrir, sincronizar e incorporar empresas y usuarios residentes en bases de datos de aplicaciones periféricas (*satélites*) hacia el ecosistema central de ATS.

---

## 1. Descubrimiento y Sincronización de Empresas Remotas

### 1.1. Ruta y Activación
- **Ubicación**: Pestaña **Gestión de Empresas** (`/user/backoffice-suite/companies`), seleccionando la sub-pestaña **`📥 Importar desde App Satélite`** (`activeSubTab = 'import'`).

### 1.2. Selector de Aplicación Satélite Originaria
- El menú desplegable lista únicamente las aplicaciones periféricas habilitadas para la gestión de entidades de tipo `COMPANY`.
- Al seleccionar una aplicación (`selectedAppUuid`), el sistema inicializa la conexión con el endpoint satélite y dispara la búsqueda de empresas (`fetchRemoteCompanies()`).

### 1.3. Tabla de Empresas Remotas Detectadas
Cada registro remoto recuperado presenta:
- **Código Origen (`cmp_cod`)**: Identificador único de la empresa en la base de datos satélite.
- **Nombre de Empresa Remota (`cmp_name`)**: Razón social registrada en el satélite.
- **CUIT y Correo (`cmp_cuit`, `cmp_email`)**: Datos fiscales y de contacto.
- **Estado de Sincronización**:
  - `✓ Importada en ATS`: La empresa ya existe en el catálogo central (coincidencia por código o CUIT).
  - `Pendiente de Copiar`: La empresa solo existe en el satélite y requiere ser importada.

### 1.4. Acción de Copia a ATS (`importRemoteCompany`)
- Al pulsar **`📥 Copiar a ATS`**, el componente activa un spinner de carga (`importingMap[rc.cmp_cod]`).
- El backend de ATS copia la entidad hacia la tabla central `cmp_companies` y actualiza la vista marcándola como `Sincronizado`, quedando disponible de inmediato en el Catálogo Central.

---

## 2. Importación y Vinculación de Usuarios Remotos

Además de las empresas, los operadores pueden importar cuentas de usuario originarias de los satélites y asociarlas directamente como miembros de una empresa en ATS.

### 2.1. Flujo en el Modal de Gestión de Miembros
1. En el Catálogo Central, abrir el modal de miembros pulsando el botón **`👥 Miembros`** sobre cualquier empresa.
2. En la columna izquierda (*Usuarios Disponibles*), seleccionar la subpestaña **`📡 Usuarios Satélites`** (`usersSubTab = 'remote'`).
3. **Seleccionar App Satélite**: Elegir la aplicación de origen en el desplegable (`selectedSatelliteAppForUsers`).
4. **Búsqueda Remota (`fetchRemoteUsers`)**: El sistema consulta la base de usuarios de la aplicación satélite seleccionada (`loadingRemoteUsers`).

### 2.2. Copia y Vinculación Asistida (`importAndLinkRemoteUser`)
- La lista remota muestra los usuarios detectados junto a su nombre de usuario (`nick`) y correo.
- El administrador define el **Rol Predeterminado a Asignar** (`OWNER`, `ADMIN`, `MEMBER`, `AUDITOR`) en el selector superior.
- Al pulsar **`📥 Importar y Vincular`**:
  1. Si el usuario no existe en la base central de ATS, se crea automáticamente su ficha de usuario (`usr_users`).
  2. Se genera el vínculo de membresía en `usrcmp_user_companies` con el rol elegido.
  3. El usuario pasa automáticamente a la columna derecha de *Miembros Vinculados*.
