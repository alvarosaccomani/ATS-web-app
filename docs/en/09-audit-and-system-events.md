# 9. Audit, Logs & Real-Time Events

The **Audit & Telemetry Console** (`AuditTabComponent`) delivers operational visibility into identity access management, perimeter security audits, and system events with real-time WebSocket streaming.

---

## 1. Access & Console Layout

- **Route Path**: `/user/backoffice-suite/audit`
- **Primary Consoles**:
  - **User Accounts Governance**: Global directory, profile edits, and activation status.
  - **Authentication Access Logs (`UserAuthLogItem`)**: Real-time sign-in event ledger.
  - **System Events Telemetry (`SystemEventItem`)**: Operational events and satellite microservice alerts.

---

## 2. Authentication Audit Ledger (`UserAuthLogItem`)

Under the **`Authentication Logs`** sub-tab (`activeLogsTab = 'auth'`), powered by `UserAuthLogsService`:
- **Identity & Account**: User nickname (`nick`) and email address.
- **Client IP Address**: Originating public or network IP address.
- **User-Agent Header**: Client browser and operating system signature.
- **Authentication Result**: Distinctive badges (`SUCCESS` in green, `FAILED` in red).
- **Exact Timestamp**: Millisecond-accurate record time.
- **Dedicated Pagination**: Independent controls (`authLogsPage`, `authLogsPerPage`, `authLogsTotal`).

---

## 3. System Events Ledger (`SystemEventItem`)

Under the **`System Events`** sub-tab (`activeLogsTab = 'system'`), powered by `SystemEventsService`:
- **Event Identifier**: Classification key (e.g. `APP_PROVISIONED`, `TENANT_CREATED`, `BACKUP_COMPLETED`, `SSO_EXCHANGE`).
- **Severity Level**: Triage tier (`INFO`, `WARNING`, `ERROR`, `CRITICAL`).
- **Originating Module**: Satellite application or core service that fired the event.
- **Event Payload**: Detailed JSON metadata capturing involved IDs and state snapshots.
- **Dedicated Pagination**: Isolated page controls (`systemEventsPage`, `systemEventsTotal`).

---

## 4. Live Telemetry Streaming (WebSockets)

- `AuditTabComponent` maintains persistent subscriptions via `SocketService`.
- Security attempts or satellite alerts push immediate socket payloads, dynamically inserting new rows at the top of the relevant ledger without user-driven page reloads.
