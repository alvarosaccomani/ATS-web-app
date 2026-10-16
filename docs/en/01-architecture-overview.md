# 1. General Architecture & ATS Ecosystem

The **ATS (Application Tracking & Tenant Suite)** ecosystem is a multi-tenant and multi-application hub developed with Angular 22 using standalone component architecture, fine-grained reactivity via Angular Signals, and bidirectional real-time communication powered by Socket.IO.

---

## 1. System Topology

```
  ┌─────────────────────────────────────────────────────────┐
  │                 ATS Web App (Frontend)                 │
  │    Angular 22 Standalone Components + Signals           │
  └───────────────┬─────────────────────────┬───────────────┘
                  │ HTTP / REST             │ WebSockets
                  ▼                         ▼
  ┌─────────────────────────────┐ ┌─────────────────────────┐
  │   API ATS Clean Architecture│ │   Socket.IO Gateway     │
  │   Node.js Core Backend      │ │   Real-Time Events      │
  └───────────────┬─────────────┘ └─────────────────────────┘
                  │
                  ├──────────────────────────────┐
                  ▼                              ▼
     ┌────────────────────────┐      ┌────────────────────────┐
     │  Central Database      │      │ Satellite Applications │
     │  (Tenants, Users, Apps)│      │ (ERP, CRM, Stock, etc.)│
     └────────────────────────┘      └────────────────────────┘
```

---

## 2. Key Architectural Concepts

### 2.1. Tenancy & Companies (`CompanyItem`)
- The user's operational session in the backoffice is centered around an **Active Company** (`activeCompany`).
- Active company state is managed reactively inside `CompaniesService` using an Angular Signal (`signal<CompanyItem | null>`), synchronized automatically with `localStorage` (`ats_active_company`).
- When a user selects a different company, downstream reactive components (`LauncherTabComponent`, `SubscriptionsTabComponent`, etc.) immediately re-evaluate active subscriptions, accessible apps, and tenant permissions.

### 2.2. Satellite Applications (`ApplicationItem`)
- ATS operates as a **master platform (hub)** for peripheral satellite applications.
- Each registered satellite application possesses its unique identifier (`app_uuid`), code (`app_cod`), database connection string (`app_dbname`), and external URL (`app_url`).
- Cross-application authentication into satellites is secured using single-use SSO tokens generated via `AuthService.getSSOToken(app_uuid)`.

### 2.3. Role-Based Access Control (RBAC)
User-company associations are governed by four distinct permission tiers:
1. **`OWNER`**: Company owner and root administrator. Unrestricted control over the tenant, members, and billing.
2. **`ADMIN`**: Operational administrator. Manages members and configures application settings.
3. **`MEMBER`**: Standard authenticated user with access to subscribed modules.
4. **`AUDITOR`**: Read-only oversight role for auditing and financial reporting.

---

## 3. Route & Module Architecture

| Route Path | Base Component | Purpose | Security Requirement |
| :--- | :--- | :--- | :--- |
| `/auth/*` | `AuthLayoutComponent` | Login, sign up, account confirmation, and password recovery. | Public / Guest |
| `/public/*` | `PublicLayoutComponent` | Welcome landing portal and public presentations. | Public |
| `/user/backoffice-suite/*` | `UserLayoutComponent` + `BackofficeSuiteComponent` | Main administrative cockpit: launcher, companies, tickets, and audits. | `authGuard` (Valid JWT Token) |
