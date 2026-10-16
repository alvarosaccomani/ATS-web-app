# 1. Arquitectura General y Ecosistema ATS

El ecosistema **ATS (Application Tracking & Tenant Suite)** es una plataforma multi-inquilino (*multi-tenant*) y multi-aplicación diseñada sobre Angular 22 con arquitectura de componentes *standalone*, control de reactividad granular mediante Angular Signals y comunicación asíncrona bidireccional vía Socket.IO.

---

## 1. Topología del Sistema

```
  ┌─────────────────────────────────────────────────────────┐
  │                 ATS Web App (Frontend)                 │
  │    Angular 22 Standalone Components + Signals           │
  └───────────────┬─────────────────────────┬───────────────┘
                  │ HTTP / REST             │ WebSockets
                  ▼                         ▼
  ┌─────────────────────────────┐ ┌─────────────────────────┐
  │   API ATS Clean Architecture│ │   Socket.IO Gateway     │
  │   Node.js Core Backend      │ │   Eventos en Tiempo Real│
  └───────────────┬─────────────┘ └─────────────────────────┘
                  │
                  ├──────────────────────────────┐
                  ▼                              ▼
     ┌────────────────────────┐      ┌────────────────────────┐
     │  Base de Datos Central │      │ Aplicaciones Satélites │
     │  (Tenants, Users, Apps)│      │ (ERP, CRM, Stock, etc.)│
     └────────────────────────┘      └────────────────────────┘
```

---

## 2. Conceptos Clave de la Arquitectura

### 2.1. Tenancy y Empresas (`CompanyItem`)
- Toda la sesión operativa del usuario en el backoffice gira en torno a una **Empresa Activa** (`activeCompany`).
- El estado de la empresa activa se gestiona de forma reactiva en `CompaniesService` mediante una señal (`signal<CompanyItem | null>`) sincronizada automáticamente con `localStorage` (`ats_active_company`).
- Cuando un usuario cambia de empresa, los componentes suscriptores (`LauncherTabComponent`, `SubscriptionsTabComponent`, etc.) reaccionan inmediatamente actualizando sus suscripciones, catálogos y accesos permitidos.

### 2.2. Aplicaciones Satélites (`ApplicationItem`)
- ATS no es un monolito aislado: actúa como **plataforma madre (hub)** para aplicaciones satélites periféricas.
- Cada aplicación satélite registrada cuenta con su propio identificador (`app_uuid`), código unívoco (`app_cod`), base de datos (`app_dbname`) y URL de acceso (`app_url`).
- La autenticación cruzada hacia los satélites se realiza mediante tokens SSO seguros de un solo uso generados por `AuthService.getSSOToken(app_uuid)`.

### 2.3. Control de Acceso Basado en Roles (RBAC)
Cada vínculo entre un usuario y una empresa se rige por la tabla de relaciones con cuatro niveles de privilegio:
1. **`OWNER`**: Propietario / Administrador Máximo. Control total de la empresa, miembros y facturación.
2. **`ADMIN`**: Administrador operativo. Gestión de miembros y parametrización de aplicaciones.
3. **`MEMBER`**: Usuario estándar con acceso a los módulos habilitados por suscripción.
4. **`AUDITOR`**: Rol de solo lectura para fiscalización y control contable.

---

## 3. Estructura de Rutas y Módulos

| Segmento de Ruta | Componente Base | Propósito | Requisito de Seguridad |
| :--- | :--- | :--- | :--- |
| `/auth/*` | `AuthLayoutComponent` | Login, registro, activación y reseteo de claves. | Público / Invitado |
| `/public/*` | `PublicLayoutComponent` | Portal de bienvenida y presentación general. | Público |
| `/user/backoffice-suite/*` | `UserLayoutComponent` + `BackofficeSuiteComponent` | Panel principal de administración, launcher, empresas, tickets y auditoría. | `authGuard` (Token JWT válido) |
