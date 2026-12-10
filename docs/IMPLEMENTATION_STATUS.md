# PaySplit implementation status

## Frontend experience delivered in this commit

- [x] Account entry: sign-up/login screens and demo workspace access
- [x] Stage 1 onboarding: profile fields, verification location, ID type/number, identity-provider hand-off and liveness placeholder
- [x] Stage 2 onboarding: employer, monthly salary, payday, first wallet, beneficiary and split rule
- [x] Dashboard: salary, wallet balances, next payday, distribution chart, activity, wallet list and setup checklist
- [x] Transactions: incoming/outgoing history, search and export hand-off
- [x] Destinations: wallet CRUD, savings targets, beneficiary CRUD and basic account-number validation
- [x] Split rules: percentage, destination, priority, enable/disable, delete, allocation guard and local demo simulator
- [x] Profile: personal details, salary editing, account/security settings and virtual-account display
- [x] Responsive desktop and mobile navigation
- [x] Local browser persistence for demo workspace

## Production work not possible from frontend-only repository

- [ ] Backend/API and database
- [ ] Secure authentication, password hashing, sessions and recovery
- [ ] KYC/AML provider integration and real biometric liveness
- [ ] Bank list and account-name enquiry
- [ ] Licensed virtual-account issuance
- [ ] Inbound salary/deposit webhooks
- [ ] Double-entry ledger, idempotent split orchestration and reconciliation
- [ ] Outbound transfer provider and status webhooks
- [ ] Notifications, audit logs, support and operations tooling
- [ ] Security, compliance, load, accessibility and end-to-end testing

The UI marks all unavailable money movement and identity-provider actions as demo or not connected. The browser-only split simulator is not a payment or transfer.
