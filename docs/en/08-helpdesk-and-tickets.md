# 8. Helpdesk & Support Tickets

The **Helpdesk Module** (`TicketsTabComponent`) orchestrates incident tracking, operational inquiries, and technical service requests submitted by platform tenants, featuring live WebSocket updates.

---

## 1. Access & Display Modes

- **Route Path**: `/user/backoffice-suite/tickets`
- **Display Modes**:
  - `list`: Ticket inbox with filter controls and paginated navigation.
  - `create`: Creation wizard for submitting new tickets.

---

## 2. Ticket Inbox & Reactive Filters

### 2.1. Filter Options
- **Status Filter (`selectedStatus`)**: Filter tickets by open, in-progress, resolved, or closed states.
- **Ticket Type (`selectedType`)**: Segregates bug reports, operational inquiries, or feature requests.
- **Target Application (`selectedAppUuid`)**: Isolates issues specific to a chosen satellite microservice.

### 2.2. Pagination Controls
- Page index navigation buttons (`page`, `perPage`, `totalPages`).
- Live record range counters (`showingFrom`, `showingTo`, `total`).

---

## 3. Creating Support Tickets (`createForm`)

Switching to create mode renders the submission wizard:

1. **Subject / Title**: Clear summary of the issue.
2. **Impacted Application**: Dropdown designating the affected system.
3. **Severity & Priority**: Escalation level for support engineering triage.
4. **Detailed Description**: Body narrative detailing troubleshooting steps or errors.
5. **Image Attachments (`createBase64Images`)**:
   - File picker with automated in-memory Base64 serialization.
   - Thumbnail carousel featuring single-click removal and full-resolution lightbox preview (`activePreviewImage`).

---

## 4. Real-Time Collaboration (WebSockets)

- Subscribes dynamically to `SocketService` channels (`socketSubs`).
- Whenever a support engineer comments or transitions ticket status, the inbox refreshes dynamically without full-page reloads.
- Complemented by `SupportWidgetComponent`, a floating support beacon accessible across the entire application layout.
