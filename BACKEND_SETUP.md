# MBM INTELLECT — Backend setup

## Files added
- `supabase/schema.sql`: database tables, profile creation trigger and Row Level Security.
- `supabase/client.js`: browser-side auth, request submission, request listing and posted-ledger reading helpers.
- `supabase-config.example.js`: safe configuration template.

## Required one-time setup
1. Create a Supabase project: https://supabase.com/dashboard.
2. Open SQL Editor and run the complete `supabase/schema.sql` file.
3. Copy `supabase-config.example.js` to the repository root as `supabase-config.js`.
4. Replace the two placeholders with the Project URL and publishable/anon key from Project Settings → API.
5. Do not use or publish the secret/service_role key. Do not commit real customer secrets.

## Security and current limits
- RLS restricts profiles, requests and ledger reads to the signed-in owner.
- Browser clients can create their own service requests but cannot create or edit ledger entries.
- A displayed balance must be calculated only from verified, posted ledger entries.
- Payment provider webhooks, server-side ledger posting, AI services, email verification policy and production monitoring are not configured yet.
- Do not collect real customer information until privacy notices, access controls and production security have been reviewed.

## Paid-platform foundation

- `supabase/billing.sql` adds plan catalog, payment orders, and subscriptions.
- Browser users can only read active plans and their own orders/subscriptions.
- A database trigger checks that every new payment order matches the active plan's exact amount and currency, and forces new orders to remain pending; client-supplied provider identifiers are cleared.
- Browser code cannot mark a payment as paid, change prices, activate a subscription, or write to the financial ledger.
- Click/Payme confirmation must come from a verified server-side webhook before a subscription or ledger entry is activated.
- No plan prices are published until the owner approves the actual product, limits, and price.

## Still required before charging real customers

1. A real Supabase Project URL and public publishable/anon key in `supabase-config.js`.
2. Run `supabase/schema.sql`, then `supabase/billing.sql` in the Supabase SQL Editor.
3. A verified Click or Payme merchant account and its private credentials, stored only as server-side secrets.
4. A server-side payment callback/webhook that verifies provider signatures and updates payment orders, subscriptions, and ledger entries atomically.
5. Owner-approved plan names, service limits, prices, refund terms, and customer support contact.

Never place payment secrets or Supabase service-role keys in browser files or public GitHub.
