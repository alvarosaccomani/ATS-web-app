# 6. Catálogo, Configuração e Manutenção de Apps

A gestão de aplicativos (`ApplicationsTabComponent`) possibilita registrar novos sistemas no ecossistema ATS, definir parâmetros de ambiente, designar responsáveis técnicos e coordenar manutenções programadas e cópias de segurança.

---

## 1. Catálogo Geral de Aplicativos

- **Rota de Acesso**: `/user/backoffice-suite/applications`
- **Modos de Exibição**: `list` (catálogo geral), `create` (novo cadastro), `edit` (edição).

### Campos do Formulário (`appForm`)
1. **Código (`app_cod`)**: Identificador mnemônico em letras maiúsculas (ex: `ERP`, `CRM`, `LOGIS`).
2. **Nome (`app_name`)**: Título comercial da aplicação.
3. **Tipo de Aplicativo (`tapp_uuid`)**: Lista populada por `TypeApplicationsService`.
4. **Banco de Dados (`app_dbname`)**: Nome da base de dados remota associada.
5. **URL de Acesso (`app_url`)**: Endereço base de hospedagem do satélite.
6. **Tipos de Assinantes Habilitados (`app_allowedsubscribertypes`)**: Lista separada por vírgulas (`COMPANY`, `USER`).
7. **Chaves de Status**:
   - `app_active`: Ativação global no ecossistema.
   - `app_hasaccess`: Habilitação padrão de visibilidade no inicializador.

---

## 2. Responsáveis Técnicos e Planos Comerciais

- **Responsáveis pelo Aplicativo (`application-responsibles`)**: Vinculação de usuários e papéis com permissão para homologar atualizações.
- **Planos Comerciais (`plans.service`)**: Modelagem das assinaturas vinculadas (código, valor, moeda, recorrência e limites de cotas).

---

## 3. Telas Específicas de Configuração e Manutenção

Por meio dos botões de contexto de cada aplicativo, os gestores acessam duas consolas dedicadas:

### 3.1. Variáveis de Configuração (`/user/backoffice-suite/application-settings/:app_uuid`)
- Gerenciado por `ApplicationSettingsTabComponent`.
- Permite configurar parâmetros chave-valor consumidos em tempo de execução pela API satélite.

### 3.2. Manutenção e Backups (`/user/backoffice-suite/application-maintenance/:app_uuid`)
- Gerenciado por `ApplicationMaintenanceTabComponent`.
- **Janelas de Manutenção (`application-maintenances`)**: Agendamento de paradas técnicas com mensagens públicas aos usuários.
- **Backups do Banco (`application-backups`)**: Histórico de arquivos compactados, integridade das cópias e download de arquivos de recuperação.
