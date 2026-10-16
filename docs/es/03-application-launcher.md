# 3. Launcher de Aplicaciones Satélites

El **Launcher de Aplicaciones** (`LauncherTabComponent`) es el centro de control operativo del usuario, donde se presentan las tarjetas de todas las aplicaciones periféricas habilitadas para la empresa actualmente seleccionada.

---

## 1. Acceso y Contexto de Tenancy

- **Ruta de Acceso**: `/user/backoffice-suite/launcher`
- **Sensibilidad de Tenancy**: El componente implementa un `effect()` reactivo de Angular Signals vinculado a `CompaniesService.activeCompany()`. Cada vez que el usuario conmuta la empresa activa en el menú superior, el Launcher recarga automáticamente el listado de aplicaciones y valida las suscripciones vigentes para ese tenant específico.

---

## 2. Anatomía de las Tarjetas de Aplicación (`LauncherApp`)

Cada aplicación se visualiza mediante una tarjeta interactiva con los siguientes elementos visuales y de estado:

1. **Identidad Visual**:
   - Nombre de la aplicación (`name`) y código mnemónico (`app_cod`).
   - Descripción funcional del módulo (`description`).
   - Colores corporativos configurables (`bkColor`, `frColor`) para diferenciar visualmente los diferentes entornos satélites.
2. **Estado de Suscripción y Licenciamiento**:
   - **Badge de Plan Activo**: Muestra el nombre del plan suscripto (`activePlanName`).
   - **Fecha de Renovación**: Indicador de próximo vencimiento o renovación periódica (`renewsat`).
   - **Indicador de Acceso (`hasAccess`)**:
     - **Acceso Concedido (`hasAccess: true`)**: Tarjeta interactiva, habilitada para hacer clic y lanzar la sesión.
     - **Acceso Restringido (`hasAccess: false`)**: Tarjeta con aspecto atenuado (*disabled/locked*), indicando que el tenant carece de suscripción activa y ofreciendo acceso directo a la pestaña de Suscripciones.

---

## 3. Flujo de Lanzamiento y Single Sign-On (SSO)

Al hacer clic sobre una tarjeta con acceso autorizado, se dispara el método `launchApp(app)`:

1. **Generación de Token**: El componente contacta a `AuthService.getSSOToken(app.app_uuid)`.
2. **Emisión de Credencial Segura**: El backend de ATS genera un token JWT efímero con alcance exclusivo para esa aplicación satélite.
3. **Apertura de la Aplicación**:
   - Si la aplicación tiene URL configurada (`app.url`), se abre una nueva pestaña del navegador apuntando a `${app.url}?token=${ssoToken}`.
   - La aplicación satélite recibe el token, lo valida contra el hub central de ATS y establece la sesión autenticada sin solicitar nuevas credenciales al usuario.
