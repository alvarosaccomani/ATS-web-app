# 4. Gestão Global de Empresas (Tenants)

A visualização de **Gestão de Empresas** (`CompaniesTabComponent`) gerencia o ciclo de vida completo das organizações clientes (*tenants*) no ecossistema ATS, contemplando cadastros, edições, estados ativos e a vinculação detalhada de membros e papéis.

---

## 1. Acesso e Painel Central

- **Rota de Acesso**: `/user/backoffice-suite/companies`
- **Sub-abas**:
  - **Catálogo Central**: Gestão de empresas locais cadastradas no ATS.
  - **Importar de App Satélite**: Descoberta e sincronização a partir de microsserviços periféricos.
- **Cartões de Métricas Superiores**:
  - **Total de Empresas**: Quantidade global de organizações registradas.
  - **Empresas Ativas**: Contagem com a flag `cmp_active: true`.
  - **Filtro Atual**: Quantidade de registros correspondentes à busca ativa.

---

## 2. Busca e Catálogo Central

A barra de pesquisa filtra dinamicamente na memória por:
- Código ou Sigla (`cmp_cod`).
- Razão social ou nome fantasia (`cmp_name`).
- Identificação Fiscal / CNPJ / CUIT (`cmp_cuit`).
- E-mail corporativo (`cmp_email`).

### Tabela de Empresas e Ações
| Coluna | Descrição |
| :--- | :--- |
| **Código / Sigla** | Badge monoespaçado identificador (`cmp_cod`). |
| **Empresa / Organização** | Razão social e breve descrição da atividade. |
| **CNPJ / CUIT** | Documento de identificação tributária. |
| **E-mail / Telefone** | Dados principais de contato comercial. |
| **Status** | Badge verde (`Ativo`) ou vermelho (`Inativo`). |
| **Ações** | Botões rápidos: `👥 Membros`, `✏️ Editar`, `🗑️ Excluir`. |

---

## 3. Cadastro e Edição de Empresa (`companyForm`)

Ao clicar em **`＋ Nova Empresa`** ou **`✏️ Editar`**, abre-se o modal reativo controlado pelo `companyForm`:

### Campos e Regras de Validação
1. **Código / Sigla (`cmp_cod`)**:
   - **Obrigatório**. Identificador unívoco curto em caixa alta (ex: `ACME`, `LOGIS`).
2. **Nome da Empresa (`cmp_name`)**:
   - **Obrigatório**. Nome comercial ou razão social completa.
3. **Identificação Fiscal (`cmp_cuit`)**:
   - Opcional / Recomendado. Documento fiscal corporativo.
4. **E-mail de Contato (`cmp_email`)**:
   - E-mail institucional para faturamento e avisos.
5. **Telefone (`cmp_phone`)**:
   - Linha telefônica de atendimento.
6. **Endereço (`cmp_address`)**:
   - Endereço da sede ou matriz.
7. **Descrição (`cmp_description`)**:
   - Resumo da área de atuação.
8. **Chave de Ativação (`cmp_active`)**:
   - Interruptor liga/desliga para ativar ou suspender o locatário.

---

## 4. Modal de Gestão de Membros (`openUsersModal`)

Organiza o vínculo de usuários e atribuição de permissões utilizando o padrão *Transfer List*:

### 4.1. Seleção de Papel
O administrador define o nível de privilégio no seletor suspenso antes da vinculação:
- 👑 **`OWNER`**: Proprietário / Administrador Máximo com controle integral de membros, configurações e faturamento.
- 🛡️ **`ADMIN`**: Administrador operacional para manutenção interna e equipes.
- 👤 **`MEMBER`**: Membro padrão com acesso aos sistemas contratados.
- 👁️ **`AUDITOR`**: Usuário com permissão estrita de consulta para auditorias fiscais.

### 4.2. Coluna Esquerda: Usuários Disponíveis
- **Sub-aba "Usuários do Sistema" (`usersSubTab = 'system'`)**: Lista as contas da base geral ATS ainda não associadas à empresa.
- **Filtro de Pesquisa**: Campo de texto para busca por nome ou e-mail.
- **Botão `＋ Vincular`**: Associa o usuário aplicando o papel selecionado no topo.

### 4.3. Coluna Direita: Membros Vinculados
- Exibe os membros ativos na empresa (`companyUserRelations`).
- Cada item apresenta:
  - Nome completo e e-mail do integrante.
  - **Badge de Papel**: Identificação visual estilizada (`OWNER`, `ADMIN`, `MEMBER` ou `AUDITOR`).
  - **Interruptor de Status**: Alterna a associação entre ativa e suspensa (`usrcmp_active`).
  - **Botão Desvincular (`🗑️`)**: Remove o acesso do usuário após confirmação.
