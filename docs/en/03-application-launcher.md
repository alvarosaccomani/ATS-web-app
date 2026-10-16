# 3. Satellite Application Launcher

The **Application Launcher** (`LauncherTabComponent`) serves as the operational cockpit, displaying cards for all satellite micro-frontends and services enabled for the currently selected company.

---

## 1. Access & Tenancy Reactivity

- **Route Path**: `/user/backoffice-suite/launcher`
- **Tenancy Reactivity**: The component registers an Angular Signals `effect()` subscribed to `CompaniesService.activeCompany()`. Whenever the active tenant is switched in the top navigation bar, the Launcher automatically refreshes applications and re-evaluates active subscriptions for that specific company.

---

## 2. Application Card Anatomy (`LauncherApp`)

Each application is rendered via an interactive card exhibiting the following visual elements and state indicators:

1. **Visual Identity**:
   - Application display name (`name`) and code (`app_cod`).
   - High-level functional description (`description`).
   - Customizable brand colors (`bkColor`, `frColor`) to visually distinguish disparate satellite environments.
2. **Subscription & Licensing Status**:
   - **Active Plan Badge**: Displays the subscribed plan tier (`activePlanName`).
   - **Renewal Timestamp**: Shows the upcoming billing or renewal deadline (`renewsat`).
   - **Access Indicator (`hasAccess`)**:
     - **Access Granted (`hasAccess: true`)**: Fully clickable card primed for instant session launch.
     - **Restricted Access (`hasAccess: false`)**: Dimmed/locked card signifying lack of an active subscription, with a quick link redirecting to the Subscriptions tab.

---

## 3. Session Launch Flow & Single Sign-On (SSO)

Clicking on an authorized application card invokes `launchApp(app)`:

1. **Token Request**: The component calls `AuthService.getSSOToken(app.app_uuid)`.
2. **Signed Ticket Issuance**: ATS core backend generates an ephemeral, application-scoped signed JWT ticket.
3. **Application Navigation**:
   - The browser opens a new tab navigating directly to `${app.url}?token=${ssoToken}`.
   - The satellite system consumes the token, verifies cryptographic authenticity against the ATS central hub, and initializes the remote user session without redundant login prompts.
