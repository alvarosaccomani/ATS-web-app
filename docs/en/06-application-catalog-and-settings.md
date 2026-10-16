# 6. App Catalog, Settings & Maintenance

The application administration console (`ApplicationsTabComponent`) oversees the registration of new systems into the ATS ecosystem, environment parameterization, technical responsibility assignments, scheduled maintenance windows, and database backups.

---

## 1. Global Application Catalog

- **Route Path**: `/user/backoffice-suite/applications`
- **View Modes**: `list` (catalog view), `create` (registration form), `edit` (update form).

### Application Form Fields (`appForm`)
1. **Code (`app_cod`)**: Uppercase mnemonic identifier (e.g. `ERP`, `CRM`, `LOGIS`).
2. **Name (`app_name`)**: Commercial designation of the software product.
3. **Application Type (`tapp_uuid`)**: Dropdown supplied by `TypeApplicationsService`.
4. **Database Name (`app_dbname`)**: Name or identifier of the associated database instance.
5. **Base URL (`app_url`)**: Target address where the satellite microservice is hosted.
6. **Allowed Subscriber Types (`app_allowedsubscribertypes`)**: Comma-separated values (`COMPANY`, `USER`).
7. **Operational Switches**:
   - `app_active`: Toggles global availability across ATS.
   - `app_hasaccess`: Grants baseline visibility in the user launcher.

---

## 2. Technical Responsibles & Commercial Plans

- **Application Responsibles (`application-responsibles`)**: Assigns technical leads and platform roles granted authority to manage system releases.
- **Subscription Plans (`plans.service`)**: Configures tier offerings bound to the app (plan code, pricing, currency, billing cycles, and seat quotas).

---

## 3. Dedicated Configuration & Maintenance Consoles

Through context buttons on each application row, administrators navigate to dedicated management consoles:

### 3.1. Environment Parameters (`/user/backoffice-suite/application-settings/:app_uuid`)
- Managed by `ApplicationSettingsTabComponent`.
- Configures dynamic key-value parameters consumed at runtime by the remote satellite microservice.

### 3.2. Maintenance & Backups (`/user/backoffice-suite/application-maintenance/:app_uuid`)
- Managed by `ApplicationMaintenanceTabComponent`.
- **Scheduled Maintenance (`application-maintenances`)**: Programs downtime windows with public explanatory notices for end users.
- **Database Backups (`application-backups`)**: Displays backup history, file sizes, archive integrity states, and snapshot download triggers.
