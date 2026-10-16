# 4. Global Company & Tenant Management

The **Company Management** view (`CompaniesTabComponent`) oversees the complete lifecycle of client organizations (*tenants*) within the ATS ecosystem, managing registration, modifications, status flags, and comprehensive member-role associations.

---

## 1. Access & Overview Cockpit

- **Route Path**: `/user/backoffice-suite/companies`
- **Sub-Tabs**:
  - **Central Catalog**: Governance of local companies registered in ATS.
  - **Import from Satellite**: Remote discovery and synchronization from peripheral microservices.
- **Top Metrics Cards**:
  - **Total Companies**: Global count of registered organizations.
  - **Active Companies**: Tally of entities with `cmp_active: true`.
  - **Current Filter**: Live count matching the active search query.

---

## 2. In-Memory Search & Central Catalog

The search bar filters loaded records dynamically across:
- Company code / acronym (`cmp_cod`).
- Business or legal name (`cmp_name`).
- Fiscal Identification / Tax ID (`cmp_cuit`).
- Corporate email (`cmp_email`).

### Companies Table & Control Actions
| Column | Description |
| :--- | :--- |
| **Code / Acronym** | Monospaced badge identifying the tenant code (`cmp_cod`). |
| **Company / Organization** | Legal entity name and brief business description. |
| **Tax ID / CUIT** | Registered fiscal identification number. |
| **Email / Phone** | Primary commercial and technical contact coordinates. |
| **Status** | Distinctive green badge (`Active`) or red badge (`Inactive`). |
| **Actions** | Quick buttons: `👥 Members`, `✏️ Edit`, `🗑️ Delete`. |

---

## 3. Register & Edit Modal (`companyForm`)

Clicking **`＋ New Company`** or **`✏️ Edit`** opens a centered modal governed by the reactive `companyForm`:

### Form Fields & Validation Requirements
1. **Code / Acronym (`cmp_cod`)**:
   - **Required**. Unique uppercase identifier (e.g. `ACME`, `LOGIS`).
2. **Company Name (`cmp_name`)**:
   - **Required**. Full commercial or corporate designation.
3. **Fiscal ID / CUIT (`cmp_cuit`)**:
   - Optional / Highly Recommended. Regional tax identification code.
4. **Contact Email (`cmp_email`)**:
   - Corporate notification and billing email address.
5. **Phone Number (`cmp_phone`)**:
   - Telephone line or switchboard number.
6. **Physical Address (`cmp_address`)**:
   - Registered headquarters address.
7. **Description (`cmp_description`)**:
   - Industry sector or summary of corporate activity.
8. **Active State Switch (`cmp_active`)**:
   - Boolean toggle switch to enable or suspend tenant operations.

---

## 4. Member Management Modal (`openUsersModal`)

Manages user associations and permission levels using a dual-column *Transfer List* paradigm:

### 4.1. Role Selection
Administrators establish the target privilege tier via the primary dropdown before linking a member:
- 👑 **`OWNER`**: Tenant Root Administrator with authority over memberships, settings, and billing.
- 🛡️ **`ADMIN`**: Operational Administrator managing internal configuration and member accounts.
- 👤 **`MEMBER`**: Standard authenticated member granted operational app access.
- 👁️ **`AUDITOR`**: Read-only oversight role for accounting and regulatory audits.

### 4.2. Left Column: Available Users
- **"System Users" Sub-Tab (`usersSubTab = 'system'`)**: Lists global ATS platform accounts not yet linked to this tenant.
- **Search Filter**: Input filtering candidate users by name, surname, or email.
- **`＋ Link` Action Button**: Associates the user with the pre-selected role.

### 4.3. Right Column: Linked Members
- Renders the active roster of company members (`companyUserRelations`).
- Each entry displays:
  - User full name, username, and email.
  - **Role Badge**: Visually formatted according to `OWNER`, `ADMIN`, `MEMBER`, or `AUDITOR`.
  - **Status Toggle**: Toggles membership between active and suspended (`usrcmp_active`).
  - **Unlink Button (`🗑️`)**: Revokes company access after confirmation.
