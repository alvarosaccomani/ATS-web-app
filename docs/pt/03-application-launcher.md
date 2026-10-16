# 3. Inicializador de Aplicativos Satélites

O **Inicializador de Aplicativos** (`LauncherTabComponent`) funciona como o cockpit operacional central do usuário, exibindo os cartões de todos os aplicativos satélites liberados para a empresa ativa selecionada.

---

## 1. Acesso e Reatividade de Tenancy

- **Rota de Acesso**: `/user/backoffice-suite/launcher`
- **Sensibilidade de Locatário (Tenancy)**: O componente utiliza um `effect()` de Angular Signals associado a `CompaniesService.activeCompany()`. Ao alternar a empresa ativa na barra superior, o Inicializador recarrega dinamicamente a grade de aplicativos e reavalia as assinaturas da organização correspondente.

---

## 2. Anatomia dos Cartões de Aplicativos (`LauncherApp`)

Cada aplicativo é apresentado em um cartão interativo com os seguintes componentes visuais e estados:

1. **Identidade Visual**:
   - Nome do aplicativo (`name`) e sigla unívoca (`app_cod`).
   - Descrição funcional (`description`).
   - Cores corporativas personalizadas (`bkColor`, `frColor`) para diferenciação visual de cada ambiente.
2. **Status de Assinatura e Licenciamento**:
   - **Badge de Plano Ativo**: Indica o plano atualmente contratado (`activePlanName`).
   - **Data de Renovação**: Mostra o prazo do próximo faturamento ou ciclo (`renewsat`).
   - **Indicador de Acesso (`hasAccess`)**:
     - **Acesso Liberado (`hasAccess: true`)**: Cartão ativo, clicável para inicialização imediata.
     - **Acesso Bloqueado (`hasAccess: false`)**: Cartão com visual desabilitado (*locked*), informando a ausência de plano ativo e oferecendo atalho para a aba de Assinaturas.

---

## 3. Fluxo de Inicialização e Single Sign-On (SSO)

Ao clicar em um cartão com acesso liberado, executa-se o método `launchApp(app)`:

1. **Solicitação de Token**: O componente aciona `AuthService.getSSOToken(app.app_uuid)`.
2. **Emissão de Tíquete Assinado**: O backend ATS gera um token JWT de uso único e escopo restrito ao aplicativo satélite.
3. **Abertura do Aplicativo**:
   - O navegador abre uma nova aba direcionada para `${app.url}?token=${ssoToken}`.
   - O sistema satélite valida o tíquete contra o hub central ATS e inicia a sessão autenticada sem exigir nova identificação.
