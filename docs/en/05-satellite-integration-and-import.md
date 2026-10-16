# 5. Satellite Integration & Import

The **Satellite Integration** subsystem empowers administrators to discover, synchronize, and ingest peripheral companies and user accounts from distributed satellite databases into the ATS central tenancy hub.

---

## 1. Remote Company Discovery & Synchronization

### 1.1. Navigation & Activation
- **Location**: Navigate to **Company Management** (`/user/backoffice-suite/companies`) and click the **`📥 Import from Satellite App`** sub-tab (`activeSubTab = 'import'`).

### 1.2. Originating Satellite Application Selector
- The dropdown menu filters and displays satellite microservices explicitly allowed to manage `COMPANY` domain entities.
- Selecting an application (`selectedAppUuid`) initializes a handshake with the remote target endpoint and triggers discovery via `fetchRemoteCompanies()`.

### 1.3. Detected Remote Companies Table
Each remote record presents:
- **Origin Code (`cmp_cod`)**: Unique business key in the satellite database.
- **Remote Company Name (`cmp_name`)**: Commercial name stored remotely.
- **Tax ID & Email (`cmp_cuit`, `cmp_email`)**: Fiscal details and primary contacts.
- **Synchronization State**:
  - `✓ Imported in ATS`: Company already matches a central record (matched by code or tax ID).
  - `Pending Copy`: Entity exists solely on the satellite and requires ingestion.

### 1.4. Ingestion Action (`importRemoteCompany`)
- Clicking **`📥 Copy to ATS`** triggers a spinner state (`importingMap[rc.cmp_cod]`).
- ATS backend clones the company into `cmp_companies` and refreshes the view to `Synchronized`, immediately reflecting it in the Central Catalog.

---

## 2. Remote User Ingestion & Membership Linking

Beyond tenant organizations, operators can import remote user credentials originated in satellite apps, directly binding them as authenticated members of an ATS company.

### 2.1. Member Modal Workflow
1. In the Central Catalog, click **`👥 Members`** on any company record.
2. In the left column (*Available Users*), click the **`📡 Satellite Users`** sub-tab (`usersSubTab = 'remote'`).
3. **Select Satellite Source**: Pick the source application via `selectedSatelliteAppForUsers`.
4. **Remote Fetch (`fetchRemoteUsers`)**: Queries the remote satellite user table (`loadingRemoteUsers`).

### 2.2. Automated Copy & Link Action (`importAndLinkRemoteUser`)
- Remote accounts render with username (`nick`) and email.
- The administrator selects the target **Default Role to Assign** (`OWNER`, `ADMIN`, `MEMBER`, `AUDITOR`) from the top header selector.
- Clicking **`📥 Import & Link`**:
  1. Clones the remote user identity into ATS central accounts (`usr_users`) if not yet present.
  2. Creates the membership relation in `usrcmp_user_companies` with the selected role.
  3. Moves the user to the right-hand *Linked Members* panel instantly.
