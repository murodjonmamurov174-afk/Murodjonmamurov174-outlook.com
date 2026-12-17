// MBM backend safety guardrails. Run with: node tests/backend-safety-check.js
const fs = require('node:fs');
const assert = require('node:assert/strict');

const config = fs.readFileSync('supabase-config.js', 'utf8');
const client = fs.readFileSync('supabase/client.js', 'utf8');
const schema = fs.readFileSync('supabase/schema.sql', 'utf8');
const billing = fs.readFileSync('supabase/billing.sql', 'utf8');

assert.match(config, /YOUR_PROJECT_ID/, 'Public Supabase URL must remain an explicit placeholder until configured.');
assert.match(config, /YOUR_PUBLIC_PUBLISHABLE_OR_ANON_KEY/, 'Public key must remain an explicit placeholder until configured.');
assert.doesNotMatch(config.split('\n').filter(line => !line.trimStart().startsWith('//')).join('\n'), /service_role|sb_secret_/i, 'A server secret must never appear in browser config.');
assert.doesNotMatch(client.split('\n').filter(line => !line.trimStart().startsWith('//')).join('\n'), /service_role|sb_secret_/i, 'A server secret must never appear in browser client code.');
assert.match(schema, /alter table public\.ledger_entries enable row level security/i);
assert.match(schema, /security definer set search_path = pg_catalog, public, pg_temp/i, 'Auth trigger function must pin its search path.');
assert.match(schema, /Users can view own ledger entries/i);
assert.match(schema, /service_requests_subject_length_check[\s\S]*?char_length\(subject\) between 1 and 160/i, 'Database must cap request subject length.');
assert.match(schema, /service_requests_details_length_check[\s\S]*?char_length\(details\) between 1 and 5000/i, 'Database must cap request details length.');
assert.doesNotMatch(client, /from\(['"]ledger_entries['"]\)\s*\.insert/i, 'Browser client must not write ledger entries.');
assert.match(billing, /Users can create own pending payment orders/i);
assert.match(billing, /status = 'pending'/i);
assert.match(billing, /Intentionally no browser policies/i);
assert.match(billing, /create or replace function public\.validate_payment_order/i, 'Payment order validation trigger is missing.');
assert.match(billing, /as \$\$\s*declare[\s\S]*?end;\s*\$\$;/i, 'Payment validation PL/pgSQL function must have a balanced dollar-quoted body.');
assert.match(billing, /new\.amount <> selected_plan\.amount/i, 'Payment amount must match the active plan.');
assert.match(billing, /new\.currency <> selected_plan\.currency/i, 'Payment currency must match the active plan.');
assert.match(billing, /new\.status := 'pending'/i, 'Client-created payment orders must remain pending.');
assert.match(billing, /new\.provider_order_id := null/i, 'Clients must not choose provider order identifiers.');
assert.match(billing, /security definer/i, 'Plan price validation must bypass client RLS safely.');
assert.match(billing, /set search_path = pg_catalog, public, pg_temp/i, 'Security-definer function must pin its search path.');
assert.match(billing, /before insert on public\.payment_orders/i, 'Payment validation must run before insert.');

console.log('MBM backend safety checks passed.');
