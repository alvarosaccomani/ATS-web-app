# 2. Authentication, Session & Security

The authentication module centralizes identity management, JWT token issuance, high-security password validation, and Single Sign-On (SSO) credential delegation to satellite applications.

---

## 1. Routes & Views

| Route | Component | Description |
| :--- | :--- | :--- |
| `/auth/login` | `LoginComponent` | Standard sign-in and entry point for delegated SSO redirection. |
| `/auth/register` | `RegisterComponent` | User registration with real-time reactive field validation. |
| `/auth/confirm-account/:usr_ConfirmationToken` | `ConfirmAccountComponent` | Activation token processing from confirmation emails. |
| `/auth/forgot-password` | `ForgotPasswordComponent` | Password recovery link dispatch form. |
| `/auth/reset-password/:usr_ResetPasswordToken` | `ResetPasswordComponent` | Password reset interface verified against URL tokens. |
| `/auth/sso` | `SsoCallbackComponent` | Federated authentication callback receiver. |

---

## 2. User Sign-In (`/auth/login`)

### 2.1. Form Fields & Validation
- **User / Email (`usr_user`)**: Required. Accepts registered username (`nick`) or email address.
- **Password (`usr_password`)**: Required. Minimum length of 6 characters.

### 2.2. Direct Flow vs. Satellite SSO Redirection
1. **Direct Flow**: Without query parameters, successful authentication persists credentials in local storage and redirects to `/user/backoffice-suite`.
2. **Satellite SSO Flow**: When the URL includes query parameters `redirect` and `app_cod`:
   - Invokes `AuthService.getAppConfig(appCod)` to resolve the satellite's `app_uuid`.
   - Calls `AuthService.getSSOToken(app_uuid)` to generate a short-lived signed ticket.
   - Redirects the browser to `${redirectUrl}?token=${tokenRes.data.token}`, finishing transparent authentication into the satellite app.

---

## 3. User Registration (`/auth/register`)

### 3.1. Fields & Real-Time Dynamic Validation
The reactive form executes live validity checks with immediate visual feedback:

- **First Name (`usr_name`)**: Required. Minimum 2 characters.
- **Last Name (`usr_surname`)**: Required. Minimum 2 characters.
- **Username (`usr_nick`)**:
  - Minimum 3 characters.
  - **Asynchronous Check**: Queries backend availability (`nickChecking`, `nickExists`). Displays a green badge when available or red error notice if taken.
- **Email Address (`usr_email`)**:
  - Valid RFC email format (`Validators.email`).
  - **Live Availability Check**: Proactively detects existing accounts (`emailChecking`, `emailExists`).
- **Password (`usr_password`)**:
  - Enforces uppercase, lowercase, numeric, and special character presence. Minimum length of 8 characters.
  - **Strength Progress Bar**: Animated bar (`progressWidth`, `barColor`) transitioning from red (`#dc3545`), yellow (`#ffc107`), to green (`#198754`).
- **Confirm Password (`usr_confirm_password`)**:
  - Cross-field validator (`mustMatch`). Submissions are blocked until values strictly match.

---

## 4. Account Confirmation & Password Reset

### 4.1. Account Confirmation (`/auth/confirm-account/:token`)
- Extracts the activation token and invokes `AuthService.confirmAccount(token)`.
- Renders an asynchronous spinner followed by an activation status card providing a direct navigation button back to the login screen.

### 4.2. Password Reset (`/auth/forgot-password` & `/auth/reset-password/:token`)
- Users submit their email address to trigger a signed recovery link.
- Clicking the link routes to `/auth/reset-password/:token`, verifying token validity and enforcing platform password strength requirements.

---

## 5. Angular Security Layer

- **`authGuard` (`src/app/core/guards/auth-guard.ts`)**: Protects all `/user/**` routes, validating active session tokens and rerouting unauthorized requests to `/auth/login`.
- **`authInterceptor` (`src/app/core/interceptors/auth-interceptor.ts`)**: Attaches the `Authorization: Bearer <token>` HTTP header to requests and purges expired sessions upon receiving `401 Unauthorized` responses.
