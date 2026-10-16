# 9. Auditoria, Logs e Eventos em Tempo Real

O módulo de **Auditoria e Telemetria** (`AuditTabComponent`) oferece visibilidade sobre o controle de acessos, segurança perimétrica e ocorrências do sistema com transmissão contínua via WebSockets.

---

## 1. Acesso e Estrutura Geral

- **Rota de Acesso**: `/user/backoffice-suite/audit`
- **Seções Principais**:
  - **Gestão de Contas de Usuários**: Diretório global, alteração cadastral e status de ativação.
  - **Logs de Autenticação (`UserAuthLogItem`)**: Histórico de acessos e tentativas de login.
  - **Eventos do Sistema (`SystemEventItem`)**: Telemetria operacional e avisos de microsserviços.

---

## 2. Registro de Autenticações (`UserAuthLogItem`)

Na sub-aba **`Logs de Autenticação`** (`activeLogsTab = 'auth'`), alimentada pelo `UserAuthLogsService`:
- **Identidade do Usuário**: Apelido (`nick`) e e-mail cadastrado.
- **Endereço IP**: IP de origem da tentativa de autenticação.
- **Navegador e Dispositivo**: Identificação da plataforma cliente (User-Agent).
- **Resultado do Acesso**: Badges indicativos (`SUCCESS` em verde, `FAILED` em vermelho).
- **Data e Hora**: Estampa precisa de data e horário.
- **Paginação Própria**: Navegação dedicada (`authLogsPage`, `authLogsPerPage`, `authLogsTotal`).

---

## 3. Registro de Eventos do Sistema (`SystemEventItem`)

Na sub-aba **`Eventos do Sistema`** (`activeLogsTab = 'system'`), coordenada pelo `SystemEventsService`:
- **Tipo de Evento**: Classificação da ocorrência (ex: `APP_PROVISIONED`, `TENANT_CREATED`, `BACKUP_COMPLETED`, `SSO_EXCHANGE`).
- **Nível de Gravidade**: Categorias de criticidade (`INFO`, `WARNING`, `ERROR`, `CRITICAL`).
- **Módulo de Origem**: Microsserviço ou rotina emissora da notificação.
- **Conteúdo (Payload)**: Detalhamento em JSON com identificadores associados.
- **Paginação Própria**: Controles isolados (`systemEventsPage`, `systemEventsTotal`).

---

## 4. Transmissão em Tempo Real (WebSockets)

- O `AuditTabComponent` mantém assinaturas abertas por meio do `SocketService`.
- Novas tentativas de acesso ou alertas dos satélites inserem linhas dinamicamente no topo das tabelas sem necessidade de atualizar a página.
