# PaySplit Web

Responsive Next.js + React + TypeScript implementation of the PaySplit salary-management experience.

## Run locally

From the repository root:

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:3000.

## Implemented experience

- Sign-up and login entry screens, plus an explorable demo workspace.
- Two-stage onboarding: personal/identity details, document and liveness verification hand-off states, then employer/salary/payday, first wallet, beneficiary and split rule.
- Dashboard with wallet totals, salary details, expected payday, allocation distribution, recent activity, wallet summaries and setup checklist.
- Transactions with search and export hand-off.
- Destinations: create/delete wallets, targets, create/delete beneficiaries and account number validation.
- Split Rules: percentage allocation, destination, priority, enable/disable, delete, 100% allocation guard and local split simulation.
- Profile, salary editing, virtual-account display state, account/security settings.
- Responsive desktop navigation and mobile navigation.
- Local browser persistence for demo data.

## Important integration boundary

This repository currently contains the frontend. It does **not** contain a production backend, database, authentication service, identity-verification provider, bank-account/name-enquiry API, virtual-account provider, payment rails, or transfer processor. Therefore identity checks, liveness, live virtual-account issuance, deposits, salary collection and real transfers are explicitly shown as integration hand-off states and are not simulated as successful financial operations. The local split simulator only updates demo balances and transaction history in the browser.

Before production, connect server-side APIs for authentication/session management, KYC/AML and biometric liveness, bank list and account-name enquiry, virtual account issuance, inbound payment webhooks, idempotent split execution, ledger accounting, transfer status webhooks, reconciliation, audit logs, notifications and role-based operations. Never store bank credentials or identity documents in browser local storage.
