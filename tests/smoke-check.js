const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const assert = require('node:assert/strict');

const ids = [...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
assert(ids.length > 0, 'No HTML element IDs found');
assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML IDs found');

const idSet = new Set(ids);
for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
  assert(idSet.has(target), `Broken in-page link: #${target}`);
}
for (const [, target] of html.matchAll(/<label[^>]*for="([^"]+)"/g)) {
  assert(idSet.has(target), `Label points to missing control: ${target}`);
}

const requiredIds = [
  'language', 'complaint', 'analyze', 'clear', 'result',
  'service', 'need', 'customerContact', 'makeRequest',
  'sendRequest', 'copyRequest', 'requestResult'
];
for (const id of requiredIds) {
  assert(idSet.has(id), `Required UI element missing: ${id}`);
}

const scripts = html.split('<script>').slice(1).map(part => part.split('</script>')[0]);
assert(scripts.length >= 2, 'Expected application scripts were not found');
for (let i = 0; i < scripts.length; i++) {
  new vm.Script(scripts[i], { filename: `inline-script-${i + 1}.js` });
}

assert(html.includes('mailto:Murodjonmamurov174@outlook.com'), 'Email handoff missing');
assert(html.includes('navigator.clipboard.writeText(value)'), 'Copy fallback missing');
assert(html.includes('href="./privacy.html"'), 'Privacy notice link missing from homepage.');
const privacy = fs.readFileSync('privacy.html', 'utf8');
assert(privacy.includes('Maxfiylik haqida qisqa bildirishnoma'), 'Privacy notice page missing.');
assert(privacy.includes('Murodjonmamurov174@outlook.com'), 'Privacy contact email missing.');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
assert(sitemap.includes('/privacy.html'), 'Privacy notice missing from sitemap.');
console.log('MBM smoke checks passed: HTML IDs, anchors, labels, required controls, JS syntax, email and copy flows.');

assert(html.includes('src="./account.js"'), 'Supabase account module is not loaded');
for (const id of ['accountName','accountEmail','accountPassword','accountSignup','accountLogin','accountLogout','accountRefresh','accountStatus','myRequests','myLedger','requestService','requestSubject','requestDetails','sendServiceRequest']) {
  assert(idSet.has(id), `Account UI element missing: ${id}`);
}
assert(fs.existsSync('account.js'), 'Supabase account module is missing');
const account = fs.readFileSync('account.js', 'utf8');
assert(account.includes("from('service_requests').insert"), 'Authenticated service request submission is missing');
for (const code of ['BUSINESS_AI','VOICE_AI','COMPLAINT_CONTROL']) assert(html.includes(`value="${code}"`), `Service code ${code} is missing from request form`);
assert(account.includes("if (!user) throw new Error('Murojaat yuborish uchun avval tizimga kiring.')"), 'Service request must require an authenticated user');
