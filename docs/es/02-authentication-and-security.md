# 2. Autenticación, Sesión y Seguridad

El módulo de autenticación centraliza la gestión de identidades, la emisión de tokens JWT, la validación de contraseñas de alta seguridad y la delegación de credenciales Single Sign-On (SSO) hacia aplicaciones satélites.

---

## 1. Rutas de Acceso y Vistas

| Ruta | Componente | Descripción |
| :--- | :--- | :--- |
| `/auth/login` | `LoginComponent` | Inicio de sesión estándar y punto de entrada para SSO delegado. |
| `/auth/register` | `RegisterComponent` | Registro de nuevos usuarios con validación reactiva en tiempo real. |
| `/auth/confirm-account/:usr_ConfirmationToken` | `ConfirmAccountComponent` | Validación del token de activación enviado por correo electrónico. |
| `/auth/forgot-password` | `ForgotPasswordComponent` | Solicitud de enlace para restablecimiento de contraseña. |
| `/auth/reset-password/:usr_ResetPasswordToken` | `ResetPasswordComponent` | Formulario de cambio de contraseña con verificación de token. |
| `/auth/sso` | `SsoCallbackComponent` | Receptor de callbacks de autenticación federada. |

---

## 2. Inicio de Sesión (`/auth/login`)

### 2.1. Campos del Formulario y Validaciones
- **Usuario / Email (`usr_user`)**: Requerido. Acepta el nombre de usuario (`nick`) o dirección de correo registrada.
- **Contraseña (`usr_password`)**: Requerido. Longitud mínima de 6 caracteres.

### 2.2. Flujo de Acceso Directo vs. Redirección SSO
1. **Flujo Directo**: Si no hay parámetros en la URL, tras autenticar con éxito el sistema almacena el token de sesión y redirige a `/user/backoffice-suite`.
2. **Flujo SSO Satélite**: Si la URL contiene los query params `redirect` y `app_cod`:
   - El sistema invoca `AuthService.getAppConfig(appCod)` para resolver el `app_uuid`.
   - Llama a `AuthService.getSSOToken(app_uuid)` para emitir un ticket firmado de corta duración.
   - Redirige al navegador hacia `${redirectUrl}?token=${tokenRes.data.token}`, completando el login transparente en la aplicación satélite.

---

## 3. Registro de Usuarios (`/auth/register`)

### 3.1. Campos y Validaciones en Tiempo Real
El formulario reactivo cuenta con comprobaciones dinámicas e indicadores visuales inmediatos:

- **Nombre (`usr_name`)**: Obligatorio. Mínimo 2 caracteres.
- **Apellido (`usr_surname`)**: Obligatorio. Mínimo 2 caracteres.
- **Nombre de Usuario (`usr_nick`)**:
  - Mínimo 3 caracteres.
  - **Validación Asíncrona**: Verifica la disponibilidad del nickname en el backend (`nickChecking`, `nickExists`). Muestra badge verde si está libre o alerta roja si ya está en uso.
- **Correo Electrónico (`usr_email`)**:
  - Formato válido de email (`Validators.email`).
  - **Comprobación en tiempo real**: Detecta si el correo ya fue registrado (`emailChecking`, `emailExists`).
- **Contraseña (`usr_password`)**:
  - Requiere mayúsculas, minúsculas, números y caracteres especiales. Longitud mínima de 8 caracteres.
  - **Barra de Fortaleza Visual**: Barra de progreso animada (`progressWidth`, `barColor`) que cambia de rojo (`#dc3545`), amarillo (`#ffc107`) a verde (`#198754`).
- **Confirmar Contraseña (`usr_confirm_password`)**:
  - Validación cruzada (`mustMatch`). Si no coincide con el campo anterior, deshabilita el envío y muestra mensaje de discrepancia.

---

## 4. Recuperación y Confirmación de Cuenta

### 4.1. Confirmación de Cuenta (`/auth/confirm-account/:token`)
- Al ingresar con el token de activación, el componente procesa automáticamente la petición a través de `AuthService.confirmAccount(token)`.
- Muestra un spinner de carga y despliega una tarjeta de confirmación con botón directo para ingresar al login.

### 4.2. Recuperación de Contraseña (`/auth/forgot-password` y `/auth/reset-password/:token`)
- El usuario ingresa su correo electrónico para recibir un enlace temporal.
- Al abrir el enlace, el componente valida la vigencia del token (`usr_ResetPasswordToken`) y exige una contraseña nueva que cumpla con los estándares de seguridad de la plataforma.

---

## 5. Capa de Seguridad Angular

- **`authGuard` (`src/app/core/guards/auth-guard.ts`)**: Protege las rutas `/user/**`. Verifica la existencia del token y redirige a `/auth/login` ante accesos no autorizados.
- **`authInterceptor` (`src/app/core/interceptors/auth-interceptor.ts`)**: Añade el encabezado HTTP `Authorization: Bearer <token>` a cada solicitud hacia la API central y gestiona respuestas `401 Unauthorized` purgando la sesión vencida.
