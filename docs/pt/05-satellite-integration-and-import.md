# 5. Integração e Importação Satélite

O subsistema de **Integração Satélite** possibilita descobrir, sincronizar e incorporar empresas e usuários residentes em bancos de dados de aplicativos periféricos (*satélites*) ao ecossistema central do ATS.

---

## 1. Descoberta e Sincronização de Empresas Remotas

### 1.1. Localização e Acesso
- **Caminho**: Acesse a aba **Gestão de Empresas** (`/user/backoffice-suite/companies`) e selecione a sub-aba **`📥 Importar de App Satélite`** (`activeSubTab = 'import'`).

### 1.2. Seletor de Aplicativo Satélite de Origem
- O menu exibe os aplicativos satélites credenciados para gestão da entidade `COMPANY`.
- Ao escolher um aplicativo (`selectedAppUuid`), o sistema inicia a consulta remota disparando `fetchRemoteCompanies()`.

### 1.3. Grade de Empresas Remotas Detectadas
Cada item remoto localizado apresenta:
- **Código de Origem (`cmp_cod`)**: Identificador exclusivo no banco satélite.
- **Nome da Empresa Remota (`cmp_name`)**: Razão social cadastrada na origem.
- **CNPJ / CUIT e E-mail (`cmp_cuit`, `cmp_email`)**: Dados cadastrais e fiscais.
- **Status de Sincronização**:
  - `✓ Importada no ATS`: A empresa já existe no catálogo central (conferência por código ou CNPJ).
  - `Pendente de Cópia`: A empresa existe apenas no satélite e aguarda importação.

### 1.4. Ação de Cópia para o ATS (`importRemoteCompany`)
- Ao clicar em **`📥 Copiar para o ATS`**, ativa-se o indicador de progresso (`importingMap[rc.cmp_cod]`).
- O servidor central copia o registro para `cmp_companies` e atualiza a linha para `Sincronizado`, disponibilizando a empresa no Catálogo Central.

---

## 2. Importação e Vinculação de Usuários Remotos

Além das organizações, é possível importar credenciais originárias dos sistemas satélites e associá-las diretamente como membros de empresas no ATS.

### 2.1. Fluxo no Modal de Membros
1. No Catálogo Central, abra o modal clicando em **`👥 Membros`** sobre a empresa desejada.
2. Na coluna esquerda (*Usuários Disponíveis*), escolha a sub-aba **`📡 Usuários Satélites`** (`usersSubTab = 'remote'`).
3. **Selecionar App Satélite**: Defina o aplicativo de origem no seletor (`selectedSatelliteAppForUsers`).
4. **Consulta Remota (`fetchRemoteUsers`)**: O sistema busca as contas registradas no satélite (`loadingRemoteUsers`).

### 2.2. Ação de Cópia e Vinculação (`importAndLinkRemoteUser`)
- A lista remota traz os usuários encontrados com apelido (`nick`) e e-mail.
- O operador define o **Papel Padrão a Atribuir** (`OWNER`, `ADMIN`, `MEMBER`, `AUDITOR`) no topo do modal.
- Ao clicar em **`📥 Importar e Vincular`**:
  1. Cria o registro do usuário na tabela central `usr_users` caso ainda não exista.
  2. Estabelece o vínculo de filiação em `usrcmp_user_companies` com o papel selecionado.
  3. Transfere o usuário para o painel à direita de *Membros Vinculados*.
