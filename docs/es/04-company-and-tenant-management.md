# 4. Gestión Global de Empresas (Tenants)

La pestaña de **Gestión de Empresas** (`CompaniesTabComponent`) centraliza el ciclo de vida de las organizaciones cliente (*tenants*) en el ecosistema ATS, incluyendo el alta, modificación, estado activo y la administración detallada de miembros y roles.

---

## 1. Acceso y Panel Principal

- **Ruta de Acceso**: `/user/backoffice-suite/companies`
- **Sub-pestañas**:
  - **Catálogo Central**: Administración de empresas registradas en ATS.
  - **Importar desde App Satélite**: Descubrimiento y sincronización desde microservicios periféricos.
- **Métricas Superiores**:
  - **Total Empresas**: Cantidad global de organizaciones registradas.
  - **Empresas Activas**: Cantidad con bandera `cmp_active: true`.
  - **Filtro Actual**: Conteo reactivo según el criterio de búsqueda.

---

## 2. Búsqueda y Catálogo Central

La barra de búsqueda superior filtra dinámicamente en memoria por:
- Código o Sigla (`cmp_cod`).
- Nombre de la empresa (`cmp_name`).
- Identificación Fiscal / CUIT (`cmp_cuit`).
- Correo Electrónico (`cmp_email`).

### Tabla de Empresas y Acciones
| Columna | Descripción |
| :--- | :--- |
| **Código / Sigla** | Badge tipográfico monoespaciado (`cmp_cod`). |
| **Empresa / Organización** | Nombre comercial y descripción del rubro. |
| **CUIT** | Identificación fiscal registrada. |
| **Email / Teléfono** | Datos principales de contacto comercial. |
| **Estado** | Badge verde (`Activo`) o rojo (`Inactivo`). |
| **Acciones** | Botones de control: `👥 Miembros`, `✏️ Editar`, `🗑️ Eliminar`. |

---

## 3. Alta y Edición de Empresa (Modal Reactivo)

Al hacer clic en **`＋ Nueva Empresa`** o **`✏️ Editar`**, se despliega el modal reactivo gobernado por `companyForm`:

### Campos del Formulario y Validaciones
1. **Código / Sigla (`cmp_cod`)**:
   - **Obligatorio**. Identificador alfanumérico corto y único (ej. `ACME`, `LOGIS`).
2. **Nombre de la Empresa (`cmp_name`)**:
   - **Obligatorio**. Razón social o denominación comercial.
3. **CUIT / Identificación Fiscal (`cmp_cuit`)**:
   - Opcional / Recomendado. Formato tributario de identificación fiscal.
4. **Email de Contacto (`cmp_email`)**:
   - Dirección de correo corporativa para notificaciones y facturación.
5. **Teléfono (`cmp_phone`)**:
   - Teléfono o línea directa de atención.
6. **Dirección (`cmp_address`)**:
   - Domicilio físico o legal de la sede principal.
7. **Descripción (`cmp_description`)**:
   - Breve reseña de la actividad de la organización.
8. **Switch de Estado (`cmp_active`)**:
   - Interruptor booleano para habilitar o suspender temporalmente a la empresa.

---

## 4. Modal de Administración de Miembros (`openUsersModal`)

Permite vincular usuarios a la empresa y definir su nivel de privilegios mediante un esquema tipo *Transfer List*:

### 4.1. Selección de Rol a Asignar
Antes de vincular un miembro, el administrador selecciona el nivel de privilegios en el selector desplegable:
- 👑 **`OWNER`**: Propietario / Administrador Máximo con potestad sobre membresías, configuración de tenant y facturación.
- 🛡️ **`ADMIN`**: Administrador operativo para configuración interna y gestión de miembros.
- 👤 **`MEMBER`**: Miembro estándar con acceso operativo a los sistemas asignados.
- 👁️ **`AUDITOR`**: Usuario con acceso de solo lectura para auditorías contables o fiscales.

### 4.2. Columna Izquierda: Usuarios Disponibles
- **Subpestaña "Usuarios del Sistema" (`usersSubTab = 'system'`)**: Lista los usuarios registrados en ATS que aún no forman parte de la nómina de esta empresa.
- **Buscador Reactivo**: Campo de texto para filtrar por nombre, apellido o email.
- **Botón `＋ Vincular`**: Agrega al usuario seleccionado asignándole el rol definido en el selector.

### 4.3. Columna Derecha: Miembros Vinculados
- Despliega la lista de miembros actuales de la empresa (`companyUserRelations`).
- Cada fila expone:
  - Nombre completo y correo del usuario.
  - **Badge de Rol**: Con estilo visual diferenciado según sea `OWNER`, `ADMIN`, `MEMBER` o `AUDITOR`.
  - **Switch de Estado**: Conmuta la relación entre activa o suspendida (`usrcmp_active`).
  - **Botón Desvincular (`🗑️`)**: Remueve al usuario de la organización previa confirmación.
