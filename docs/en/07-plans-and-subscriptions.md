# 7. Plans, Billing & Subscriptions

The **Subscriptions & Billing** console (`SubscriptionsTabComponent`) manages service contracts, automatic renewals, and transaction records for the currently selected active tenant.

---

## 1. Navigation & Tenancy Reactivity

- **Route Path**: `/user/backoffice-suite/subscriptions`
- **Signals Reactivity**: Bound to `CompaniesService.activeCompany()`, the view seamlessly re-evaluates contracted subscriptions and payment logs whenever the active enterprise is altered in the top navigation bar.

---

## 2. Active Subscriptions Overview (`SubscriptionItem`)

The top panel details currently contracted software services:
- **Application & Plan Name**: Specifies the licensed module and feature tier.
- **Validity & Renewal**: Shows initiation dates and upcoming renewal cutoffs (`renewsat`).
- **Auto-Renewal Switch (`renew_auto`)**: Interactive toggle enabling or disabling scheduled recurring charges.
- **Cancel Subscription Action**: Discontinues module licensing upon completion of the active billing period.

---

## 3. Subscription Provisioning Modal (`subscribeForm`)

Clicking the subscription enrollment button invokes the provisioning modal:

1. **Application Selection (`app_uuid`)**: Dropdown of systems available for enrollment.
2. **Plan Tier (`pln_uuid`)**: Dynamically loaded plans associated with the chosen app, detailing pricing and member capacity.
3. **Payment Method & Reference**: Records receipt identifiers or billing tokens.
4. **Immediate Impact**: Upon confirmation, the Application Launcher unblocks access across the enterprise tenant instantly.

---

## 4. Transaction Audit Ledger (`TransactionItem`)

The lower table ensures financial traceability for administrative audits:
- **Transaction ID**: Unique identifier (`tr_uuid`).
- **Amount & Currency**: Billed total.
- **Payment Method**: Credit card, bank transfer, or electronic gateway.
- **Status Badge**: Color-coded badges (`COMPLETED` in green, `PENDING` in yellow, `FAILED` in red).
- **Timestamp**: Audit creation date.
