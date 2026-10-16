# 2. Autenticação, Sessão e Segurança

O módulo de autenticação centraliza a gestão de identidades, emissão de tokens JWT, validação rigorosa de senhas e delegação de credenciais Single Sign-On (SSO) para os aplicativos satélites.

---

## 1. Rotas de Acesso e Telas

| Rota | Componente | Descrição |
| :--- | :--- | :--- |
| `/auth/login` | `LoginComponent` | Acesso padrão e ponto de entrada para redirecionamento SSO delegado. |
| `/auth/register` | `RegisterComponent` | Cadastro de novos usuários com validação em tempo real. |
| `/auth/confirm-account/:usr_ConfirmationToken` | `ConfirmAccountComponent` | Processamento do token de ativação enviado por e-mail. |
| `/auth/forgot-password` | `ForgotPasswordComponent` | Solicitação de link para redefinição de senha. |
| `/auth/reset-password/:usr_ResetPasswordToken` | `ResetPasswordComponent` | Redefinição de senha com validação de token seguro. |
| `/auth/sso` | `SsoCallbackComponent` | Receptor de retornos de autenticação federada. |

---

## 2. Início de Sessão (`/auth/login`)

### 2.1. Campos do Formulário e Validações
- **Usuário / E-mail (`usr_user`)**: Obrigatório. Aceita nome de usuário (`nick`) ou endereço de e-mail cadastrado.
- **Senha (`usr_password`)**: Obrigatório. Mínimo de 6 caracteres.

### 2.2. Fluxo Direto vs. Redirecionamento SSO
1. **Fluxo Direto**: Sem parâmetros na URL, após o login com sucesso o sistema armazena o token e navega para `/user/backoffice-suite`.
2. **Fluxo SSO Satélite**: Com os query params `redirect` e `app_cod`:
   - Invoca `AuthService.getAppConfig(appCod)` para resolver o `app_uuid`.
   - Executa `AuthService.getSSOToken(app_uuid)` emitindo um tíquete assinado temporário.
   - Redireciona o navegador para `${redirectUrl}?token=${tokenRes.data.token}`, concluindo o acesso transparente no aplicativo satélite.

---

## 3. Cadastro de Usuários (`/auth/register`)

### 3.1. Campos e Validações Dinâmicas em Tempo Real
O formulário reativo conta com verificações imediatas e sinalizações visuais:

- **Nome (`usr_name`)**: Obrigatório. Mínimo 2 caracteres.
- **Sobrenome (`usr_surname`)**: Obrigatório. Mínimo 2 caracteres.
- **Nome de Usuário (`usr_nick`)**:
  - Mínimo 3 caracteres.
  - **Validação Assíncrona**: Verifica disponibilidade no servidor (`nickChecking`, `nickExists`). Exibe badge verde se disponível ou alerta vermelho se já estiver em uso.
- **E-mail (`usr_email`)**:
  - Formato válido (`Validators.email`).
  - **Checagem em tempo real**: Detecta contas já existentes (`emailChecking`, `emailExists`).
- **Senha (`usr_password`)**:
  - Exige maiúsculas, minúsculas, números e caracteres especiais. Mínimo 8 caracteres.
  - **Barra de Força da Senha**: Barra dinâmica (`progressWidth`, `barColor`) que varia entre vermelho (`#dc3545`), amarelo (`#ffc107`) e verde (`#198754`).
- **Confirmar Senha (`usr_confirm_password`)**:
  - Validador cruzado (`mustMatch`). Bloqueia o envio até a correspondência exata.

---

## 4. Confirmação de Conta e Recuperação de Senha

### 4.1. Confirmação de Conta (`/auth/confirm-account/:token`)
- Captura o token na rota e aciona `AuthService.confirmAccount(token)`.
- Apresenta feedback visual e cartão com botão direto para a tela de login.

### 4.2. Recuperação de Senha (`/auth/forgot-password` e `/auth/reset-password/:token`)
- O usuário solicita o envio de link de recuperação informando seu e-mail.
- O acesso ao link valida a integridade do token (`usr_ResetPasswordToken`) e permite registrar uma nova senha segura.

---

## 5. Camada de Segurança Angular

- **`authGuard` (`src/app/core/guards/auth-guard.ts`)**: Protege as rotas `/user/**`, verificando o token e redirecionando para `/auth/login` em acessos não autorizados.
- **`authInterceptor` (`src/app/core/interceptors/auth-interceptor.ts`)**: Injeta o cabeçalho `Authorization: Bearer <token>` em requisições à API e encerra sessões expiradas diante de códigos `401 Unauthorized`.
