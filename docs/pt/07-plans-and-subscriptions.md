# 7. Planos, Faturamento e Assinaturas

A tela de **Assinaturas e Faturamento** (`SubscriptionsTabComponent`) gerencia os contratos de serviços, renovações periódicas e o livro de transações para o locatário ativo selecionado.

---

## 1. Acesso e Reatividade de Tenancy

- **Rota de Acesso**: `/user/backoffice-suite/subscriptions`
- **Reatividade com Signals**: Sincronizado com `CompaniesService.activeCompany()`, o módulo atualiza as assinaturas e o histórico financeiro ao alternar a empresa no cabeçalho superior.

---

## 2. Visão de Assinaturas Ativas (`SubscriptionItem`)

O painel superior exibe os módulos contratados:
- **Nome do Aplicativo e Plano**: Especifica o software e o nível contratado.
- **Vigência e Renovação**: Exibe data de início e próximo vencimento (`renewsat`).
- **Renovação Automática (`renew_auto`)**: Interruptor interativo para ligar ou desligar a cobrança recorrente.
- **Ação Cancelar Assinatura**: Interrompe o licenciamento ao término do ciclo corrente.

---

## 3. Modal de Nova Assinatura (`subscribeForm`)

O acionamento do botão de contratação abre o formulário:

1. **Seleção de Aplicativo (`app_uuid`)**: Lista os sistemas disponíveis para ativação.
2. **Seleção de Plano (`pln_uuid`)**: Carregamento dinâmico dos planos vigentes com valores e limites de usuários.
3. **Forma de Pagamento e Comprovante**: Registro do método e código de transação.
4. **Efeito Imediato**: Com a confirmação, o Inicializador libera o acesso de imediato a todos os membros vinculados à organização.

---

## 4. Histórico de Transações (`TransactionItem`)

A tabela inferior garante a rastreabilidade contábil:
- **Identificador**: Código único (`tr_uuid`).
- **Valor e Moeda**: Total cobrado.
- **Método de Pagamento**: Cartão, transferência ou boleto.
- **Status da Transação**: Badges coloridos (`COMPLETED` em verde, `PENDING` em amarelo, `FAILED` em vermelho).
- **Data e Hora**: Registro temporal da transação.
