# 1. Arquitetura Geral e Ecossistema ATS

O ecossistema **ATS (Application Tracking & Tenant Suite)** é uma plataforma multilocatária (*multi-tenant*) e multiaplicativos desenvolvida sobre o Angular 22 com arquitetura de componentes *standalone*, reatividade refinada através de Angular Signals e comunicação bidirecional em tempo real via Socket.IO.

---

## 1. Topologia do Sistema

```
  ┌─────────────────────────────────────────────────────────┐
  │                 ATS Web App (Frontend)                 │
  │    Angular 22 Standalone Components + Signals           │
  └───────────────┬─────────────────────────┬───────────────┘
                  │ HTTP / REST             │ WebSockets
                  ▼                         ▼
  ┌─────────────────────────────┐ ┌─────────────────────────┐
  │   API ATS Clean Architecture│ │   Socket.IO Gateway     │
  │   Node.js Core Backend      │ │   Eventos em Tempo Real │
  └───────────────┬─────────────┘ └─────────────────────────┘
                  │
                  ├──────────────────────────────┐
                  ▼                              ▼
     ┌────────────────────────┐      ┌────────────────────────┐
     │  Banco de Dados Central│      │ Aplicativos Satélites  │
     │  (Tenants, Users, Apps)│      │ (ERP, CRM, Estoque)    │
     └────────────────────────┘      └────────────────────────┘
```

---

## 2. Conceitos Fundamentais da Arquitetura

### 2.1. Tenancy e Empresas (`CompanyItem`)
- Toda a sessão operacional do usuário no backoffice opera em torno de uma **Empresa Ativa** (`activeCompany`).
- O estado da empresa ativa é controlado de forma reativa no `CompaniesService` por meio de um Signal (`signal<CompanyItem | null>`) sincronizado automaticamente com o `localStorage` (`ats_active_company`).
- Ao alternar a empresa ativa, componentes dependentes (`LauncherTabComponent`, `SubscriptionsTabComponent`, etc.) reagem de imediato atualizando assinaturas, catálogo e permissões.

### 2.2. Aplicativos Satélites (`ApplicationItem`)
- O ATS atua como uma **plataforma central (hub)** para aplicativos satélites independentes.
- Cada aplicativo satélite cadastrado possui seu identificador único (`app_uuid`), código (`app_cod`), base de dados remota (`app_dbname`) e URL de acesso (`app_url`).
- A autenticação cruzada para os satélites é realizada com tokens SSO seguros de uso único gerados pelo `AuthService.getSSOToken(app_uuid)`.

### 2.3. Controle de Acesso Baseado em Funções (RBAC)
Cada vínculo entre usuário e empresa é definido por quatro níveis de privilégios:
1. **`OWNER`**: Proprietário / Administrador Máximo. Controle irrestrito da empresa, membros e assinaturas.
2. **`ADMIN`**: Administrador operacional. Gestão de membros e configurações de aplicativos.
3. **`MEMBER`**: Usuário padrão com acesso aos módulos assinados.
4. **`AUDITOR`**: Acesso somente leitura para controle contábil e auditoria.

---

## 3. Estrutura de Rotas e Módulos

| Rota | Componente Base | Finalidade | Requisito de Segurança |
| :--- | :--- | :--- | :--- |
| `/auth/*` | `AuthLayoutComponent` | Login, cadastro, confirmação de conta e recuperação de senha. | Público / Visitante |
| `/public/*` | `PublicLayoutComponent` | Portal de boas-vindas e apresentação institucional. | Público |
| `/user/backoffice-suite/*` | `UserLayoutComponent` + `BackofficeSuiteComponent` | Painel central administrativo: inicializador, empresas, chamados e auditoria. | `authGuard` (Token JWT válido) |
