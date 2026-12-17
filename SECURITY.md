# MBM INTELLECT — Security rules

These rules apply before connecting real customers, payments, or personal data.

## Never publish secrets
- Never put Supabase `service_role`, secret API keys, Click/Payme passwords, webhook secrets, SMTP passwords, or private tokens in `index.html`, browser JavaScript, public configuration, screenshots, or Git commits.
- The public `supabase-config.js` may contain only the Supabase project URL and publishable/anon key. Those values are designed for browser use and must still be protected by Row Level Security.
- Store server credentials only in the backend provider's encrypted environment/secrets manager.

## Money and payment integrity
- A browser redirect, screenshot, customer message, or client-side button is not proof of payment.
- Mark an order paid only after a server-side callback has authenticated the provider and verified the exact merchant, order, amount, currency, and transaction state.
- Make webhook processing idempotent: the same provider transaction must never credit the ledger twice.
- Never accept an amount, plan price, user ID, or paid status as trusted merely because it came from the browser.
- Keep ledger writes server-side. Reconcile provider transactions against the merchant dashboard.

## Customer information
- Collect only information needed to fulfil a request.
- Publish a privacy notice and support contact before collecting real customer data.
- Restrict staff access, use HTTPS, and define retention/deletion procedures.
- Do not describe the demo classifier as a live AI service.

## Release checklist
1. Configure the real Supabase project URL and public publishable/anon key.
2. Run `supabase/schema.sql` and `supabase/billing.sql` in the intended project.
3. Verify Row Level Security with separate test accounts.
4. Configure and test authenticated server-side payment callbacks in sandbox mode.
5. Confirm duplicate callbacks cannot create duplicate ledger entries.
6. Test refunds, failed payments, cancellations, and support escalation.
7. Review privacy, terms, prices, refund policy, and operational monitoring before launch.

Automated checks in `tests/backend-safety-check.js` help prevent accidental exposure; they do not replace a security audit.
