# 8. Central de Suporte e Chamados

O módulo de **Central de Suporte** (`TicketsTabComponent`) centraliza a abertura e acompanhamento de chamados, dúvidas operacionais e incidentes técnicos relatados pelos usuários, com sincronismo em tempo real via WebSockets.

---

## 1. Acesso e Modos de Visualização

- **Rota de Acesso**: `/user/backoffice-suite/tickets`
- **Modos de Exibição**:
  - `list`: Caixa de entrada de chamados com filtros e paginação.
  - `create`: Assistente de cadastro de novos chamados.

---

## 2. Caixa de Entrada e Filtros Reativos

### 2.1. Filtros de Pesquisa
- **Status (`selectedStatus`)**: Filtra chamados abertos, em análise, resolvidos ou encerrados.
- **Tipo de Chamado (`selectedType`)**: Categoriza entre erros (*bugs*), dúvidas ou melhorias.
- **Aplicativo Vinculado (`selectedAppUuid`)**: Restringe o escopo a um satélite específico.

### 2.2. Controles de Paginação
- Botões de navegação de páginas (`page`, `perPage`, `totalPages`).
- Contador de registros exibidos (`showingFrom`, `showingTo`, `total`).

---

## 3. Cadastro de Novos Chamados (`createForm`)

Ao mudar para o modo de criação, o operador preenche o formulário:

1. **Assunto / Título**: Descrição concisa da ocorrência.
2. **Aplicativo Afetado**: Menu de seleção do sistema com problema.
3. **Prioridade e Gravidade**: Grau de criticidade para atendimento.
4. **Descrição Detalhada**: Detalhamento do comportamento observado.
5. **Anexos Visuais (`createBase64Images`)**:
   - Seletor de imagens com conversão automática para Base64.
   - Galeria com opção de remoção individual e modal de visualização em alta definição (`activePreviewImage`).

---

## 4. Atualização em Tempo Real (WebSockets)

- O componente assina os canais do `SocketService` (`socketSubs`).
- Alterações promovidas pela equipe de atendimento atualizam a interface instantaneamente sem necessidade de recarregar o navegador.
- Integrado ao widget flutuante global `SupportWidgetComponent`, acessível em qualquer tela da plataforma.
