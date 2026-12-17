import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';

const $ = (id) => document.getElementById(id);
const status = $('accountStatus');
const requestsBox = $('myRequests');
const ledgerBox = $('myLedger');
const requestButton = $('sendServiceRequest');
let client = null;

function message(text, isError = false) {
  status.textContent = text;
  status.style.color = isError ? '#ff9b9b' : '#91a6bd';
}
function safeCell(value) {
  const el = document.createElement('span');
  el.textContent = value == null ? '' : String(value);
  return el;
}
function showRows(target, rows, fields, emptyText) {
  target.replaceChildren();
  if (!rows || rows.length === 0) { target.textContent = emptyText; return; }
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;margin:10px 0';
  const head = document.createElement('tr');
  fields.forEach(([label]) => { const th=document.createElement('th'); th.textContent=label; th.style.textAlign='left'; th.style.padding='8px'; head.append(th); });
  table.append(head);
  rows.forEach(row => {
    const tr=document.createElement('tr');
    fields.forEach(([,key]) => { const td=document.createElement('td'); td.style.cssText='padding:8px;border-top:1px solid #263b55'; td.append(safeCell(row[key])); tr.append(td); });
    table.append(tr);
  });
  target.append(table);
}
async function refresh() {
  if (!client) return;
  const { data: { user }, error } = await client.auth.getUser();
  if (error) throw error;
  if (!user) {
    message('Kabinetdan foydalanish uchun email orqali kiring.');
    requestsBox.textContent='Kirish talab qilinadi.';
    ledgerBox.textContent='Kirish talab qilinadi.';
    return;
  }
  message('Tizimga kirdingiz: ' + user.email);
  const [requests, ledger] = await Promise.all([
    client.from('service_requests').select('subject,status,created_at').order('created_at',{ascending:false}).limit(50),
    client.from('ledger_entries').select('amount,currency,entry_type,description,created_at').eq('status','posted').order('created_at',{ascending:false}).limit(50)
  ]);
  if (requests.error) throw requests.error;
  if (ledger.error) throw ledger.error;
  showRows(requestsBox, requests.data, [['Murojaat','subject'],['Holat','status'],['Sana','created_at']], 'Hozircha murojaat yo‘q.');
  showRows(ledgerBox, ledger.data, [['Summa','amount'],['Valyuta','currency'],['Turi','entry_type'],['Izoh','description']], 'Tasdiqlangan hisob yozuvi mavjud emas.');
}
async function run(action) {
  try { await action(); await refresh(); }
  catch (error) { message(error.message || 'Amal bajarilmadi.', true); }
}
if (!SUPABASE_URL || !SUPABASE_ANON_KEY ||
    SUPABASE_URL.includes('YOUR_PROJECT') || SUPABASE_ANON_KEY.includes('YOUR_PUBLIC')) {
  message('Backend hali sozlanmagan: Supabase Project URL va public publishable/anon key kerak.', true);
  // Disable every backend-dependent action while the project credentials are placeholders.
  ['accountSignup','accountLogin','accountLogout','accountRefresh','sendServiceRequest']
    .forEach((id) => { const button = $(id); if (button) button.disabled = true; });
  requestsBox.textContent = 'Kabinet vaqtincha faol emas: Supabase ulanishi sozlanmagan.';
  ledgerBox.textContent = 'Hisob yozuvlari Supabase ulangandan keyin ko‘rsatiladi.';
} else {
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  $('accountSignup').addEventListener('click', () => run(async () => {
    const email=$('accountEmail').value.trim(), password=$('accountPassword').value, fullName=$('accountName').value.trim();
    if (!email || password.length < 8) throw new Error('Email va kamida 8 belgili parol kiriting.');
    const { error } = await client.auth.signUp({email,password,options:{data:{full_name:fullName}}});
    if (error) throw error;
    message('Ro‘yxatdan o‘tish so‘rovi yuborildi. Email tasdiqlash talab qilinsa, pochtangizni tekshiring.');
  }));
  $('accountLogin').addEventListener('click', () => run(async () => {
    const { error } = await client.auth.signInWithPassword({email:$('accountEmail').value.trim(),password:$('accountPassword').value});
    if (error) throw error;
  }));
  $('accountLogout').addEventListener('click', () => run(async () => {
    const { error } = await client.auth.signOut(); if (error) throw error;
  }));
  $('accountRefresh').addEventListener('click', () => run(refresh));
  requestButton.addEventListener('click', () => run(async () => {
    const serviceCode = $('requestService').value;
    const subject = $('requestSubject').value.trim();
    const details = $('requestDetails').value.trim();
    if (!subject || !details) throw new Error('Murojaat mavzusi va tafsilotlarini kiriting.');
    if (subject.length > 160 || details.length > 5000) throw new Error('Matn belgilangan hajmdan oshdi.');
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError) throw authError;
    if (!user) throw new Error('Murojaat yuborish uchun avval tizimga kiring.');
    const { error } = await client.from('service_requests').insert({
      user_id: user.id, service_code: serviceCode, subject, details
    });
    if (error) throw error;
    $('requestSubject').value = '';
    $('requestDetails').value = '';
    message('Murojaatingiz qabul qilindi.');
  }));
  client.auth.onAuthStateChange(() => { refresh().catch(e=>message(e.message,true)); });
  refresh().catch(e=>message(e.message,true));
}
