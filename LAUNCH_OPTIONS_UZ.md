# MBM INTELLECT — amaliy ishga tushirish yo‘llari

Tekshiruv sanasi: 2026-12-15

## Hozir tasdiqlangan holat
- Sayt GitHub Pages statik sahifasi sifatida mavjud.
- Brauzerdagi murojaat saralash demo rejimida ishlaydi.
- `supabase-config.js` ichida haqiqiy loyiha manzili va public kalit yo‘q; qiymatlar placeholder.
- Shu sababli haqiqiy ro‘yxatdan o‘tish, serverdagi murojaatlar, balans va to‘lovni hozircha ishga tushgan deb bo‘lmaydi.
- `schema.sql` va `billing.sql` tayyorlangan, ammo ularni haqiqiy Supabase loyihasida bajarilgan deb hisoblashga dalil yo‘q.

## To‘lov qabul qilish variantlari

### 1. Paynet Xolis — QR va to‘lov havolasi orqali tez qabul qilish
Paynet'нинг расмий Xolis хизмати ўзини ўзи банд қилганлар ва ЯТТларга шахсий QR-код, тўлов ҳаволасини улашиш, ҳисоб-фактура ва NFC орқали тўлов қабул қилишни таклиф қилади. Расмий FAQ'да Xolis QR учун тадбиркор комиссияси 0% деб кўрсатилган; Ягона QR орқали тўловда 0,65% комиссия қўлланади. Бу дастлаб сайт ичидаги автоматик checkout эмас: мижозга QR ёки ҳавола юборилади, пул Xolis бизнес ҳамёнига тушади.

Ишга тушириш тартиби: Paynet иловасини ўрнатиш → Xolis хизматини очиш → Face ID орқали шахсни тасдиқлаш → рухсат этилган фаолият турини танлаш → QR/ҳаволани олиш ва мижозга юбориш. Xolis FAQ'га кўра, Paynet картасига чиқариш 0%, Uzcard/HUMO картасига 0,9%, банк ҳисоб рақамига 1%, нақд олиш 1% комиссия билан амалга оширилади. Бу комиссиялар Xolis FAQ'даги шартлар; уланишдан олдин иловадаги амалдаги тарифни текшириш керак.
- Rasmiy Xolis: https://paynet.uz/uz/xolis
- Android ilovasi: https://play.google.com/store/apps/details?id=uz.paynet.xolis
- Komissiya va yechib olish shartlari: https://paynet.uz/uz/xolis/faq

### 2. Click Business — muqobil QR yo‘li
Click rasmiy sahifasi o‘zini o‘zi band qilgan shaxslar, YTT va yuridik shaxslarni qabul qilishini bildiradi. O‘zini o‘zi band qilganlar uchun Click Business ilovasida QR va hisob yuborish orqali to‘lov qabul qilish yo‘li bor. Bunda faoliyat turi amaldagi ruxsat etilgan ro‘yxatga mos bo‘lishi, foydalanuvchi identifikatsiyadan o‘tishi va Soliqdagi o‘zini o‘zi band qilganlik sertifikati talab qilinadi. 2026-yil 1-yanvardan amal qiladigan PF-50-son Farmon 2-ilovasining 32-bandida dasturiy ta’minot, axborot tizimlari, mobil ilovalar va veb-saytlarni ishlab chiqish hamda texnik qo‘llab-quvvatlash bevosita ko‘rsatilgan; MBM amalda aynan shu xizmatni bajarsa, Soliq ilovasida shu faoliyatni tanlash imkoniyatini tekshirish kerak. Xizmat mazmuniga mos kelmaydigan faoliyat kodini tanlamaslik kerak. Bu yo‘l avtomatik ravishda MBM saytiga API/webhook ulab bermaydi — avval QR/hisob orqali qo‘lda qabul qilish mumkin.
- Rasmiy ro‘yxatdan o‘tish: https://business.click.uz/uz/register
- O‘zini o‘zi band qilganlar yo‘riqnomasi: https://business.click.uz/uz/employed
- 2026-yildagi ruxsat etilgan faoliyatlar ro‘yxati: https://www.lex.uz/uz/acts/7444738
- Sayt API integratsiyasi uchun Click merchant tasdig‘i va server tomonda callback tekshiruvi kerak.

### 3. Payme Business
Payme Merchant API orqali saytga integratsiya qilish mumkin. Payme Business rasmiy hujjatlarida Merchant API kassalari uchun yuridik maqomdagi tadbirkorlik subyektlari (masalan, YTT yoki MChJ) ko‘rsatilgan; oddiy o‘zini o‘zi band qilgan maqomi yetarli bo‘lmasligi mumkin. Merchant identifikatori va maxfiy kalit Payme tomonidan beriladi; maxfiy kalit serverda saqlanadi. Avval test merchant bilan sandbox sinovi, so‘ng live merchant tasdig‘i kerak.
- API hujjati: https://docs.payme.uz/api/introduction/

### 4. Octobank OCTO Internet Acquiring
Sayt yoki ilova uchun tayyor checkout va Open API taklif qiladi. Bankning rasmiy sahifasiga ko‘ra KYC tekshiruvi, merchant hujjatlari va Octobank hisobvarag‘i talab qilinadi; tekshiruv odatda 3–5 ish kuni, umumiy ulanish jarayoni o‘rtacha 7 ish kunigacha.
- Rasmiy ma’lumot: https://octobank.uz/uz/business/e-commerce

## To‘lov yo‘llarining muhim farqi
- Paynet Xolis yoki Click Business self-employed QR yo‘li: eng kam texnik to‘siq; QR/havola mijozga alohida yuboriladi, avtomatik sayt checkout emas.
- Click Merchant API / Payme Merchant API / OCTO internet acquiring: sayt ichidagi avtomatik checkout uchun; merchant onboarding, bank/soliq ma’lumotlari, shartnoma va server-side callback talab etiladi.
- Payme Business Merchant API bo‘yicha rasmiy hujjatlarda yuridik maqomdagi subyektlar ko‘rsatilgani sababli, faqat self-employed maqom bilan to‘g‘ridan-to‘g‘ri Payme integratsiyasi mumkin deb va’da berilmaydi.

## Tavsiya etilgan tartib
1. Avval Paynet Xolis ёки Click Business орқали ўзини ўзи банд қилганлик мақоми ва фаолият тури мос келса, QR/ҳавола орқали тўлов қабул қилишни расмийлаштириш.
2. MBM xizmatlari, yakuniy narxlar, qaytarish shartlari va mijozga topshiriladigan natijani aniq belgilash.
3. Supabase Free loyihasini yaratib, `supabase/schema.sql` va keyin `supabase/billing.sql` ni SQL Editor'da bajarish.
4. Faqat Project URL va public anon/publishable keyni `supabase-config.js` ga kiritish. Service-role yoki merchant secret hech qachon brauzerga joylanmaydi.
5. Click/Payme webhook'ini server/Edge Function'da tekshirib, faqat tasdiqlangan to‘lovdan keyin ledger yozuvini `posted` qilish.
6. Sinov to‘lovi, qaytarish, takroriy callback va noto‘g‘ri imzo holatlarini tekshirgandan keyingina real to‘lovni yoqish.

## Muhim cheklov
To‘lov provayderining merchant tasdig‘i, haqiqiy Supabase loyiha kalitlari va server secret'lari bo‘lmasdan haqiqiy pul qabul qilishni xavfsiz tarzda faollashtirib bo‘lmaydi. Demo tugmasi yoki soxta balans yaratish daromad hisoblanmaydi.


## 2026-12-15: amaliy ulanish bo‘yicha aniqlashtirish

### Eng tez qonuniy tushum yo‘li — Click Business QR
Click'нинг расмий саҳифаси ўзини ўзи банд қилган шахслар ҳам merchant сифатида рўйхатдан ўтиши мумкинлигини тасдиқлайди. Рўйхатдан ўтишдан кейин QR орқали тўлов қабул қилиш мумкин. Бу MBM сайтида автоматик checkout degani emas: mijoz QR'ni skanerlaydi va to‘lovni Click ilovasida tasdiqlaydi.
- Rasmiy ariza: https://business.click.uz/uz/register
- O‘zini o‘zi band qilganlar yo‘li: https://business.click.uz/uz/employed
- Click Business rasmiy tariflari va sayt integratsiyasi: https://business.click.uz/uz
- Click Business aloqa markazi: +998 71 231 0880; info@click.uz

### MBM saytiga avtomatik to‘lov ulash
Click rasmiy sahifasida sayt integratsiyasi alohida xizmat sifatida ko‘rsatilgan; xizmatlar uchun e’lon qilingan komissiya 2,5% gacha diapazonda. Yakuniy tarif va texnik API parametrlari Click merchant arizasi tasdiqlangach beriladi. API hujjatlari: https://docs.click.uz/ . Payme Merchant API esa serverdan JSON-RPC so‘rovlarini qabul qiladi; rasmiy protokol va metodlar: https://developer.help.paycom.uz/metody-merchant-api/ va https://developer.help.paycom.uz/protokol-merchant-api/ .

### Ishga tushirish uchun hali zarur bo‘lgan real qiymatlar
1. Supabase Project URL va public anon/publishable key — faqat brauzer konfiguratsiyasi uchun.
2. Supabase loyihasida SQL sxemalarini bajarish va Edge Function deploy qilish.
3. Click merchant tasdig‘i va Click bergan Service ID, Merchant ID, User ID hamda maxfiy secret — faqat Supabase server secrets ichiga kiritiladi. Yoki Payme kassasi tasdig‘i va Payme merchant kaliti — faqat server secrets ichiga.
4. Provayderning test muhitida prepare/complete yoki Merchant API sinovlari, takroriy callback va qaytarish sinovi.

Bu qiymatlarning hech biri hozir repozitoriyda mavjud emas. Shu sababli hozircha haqiqiy tranzaksiyani boshlash yoki pul tushganini ko‘rsatish mumkin emas. Maxfiy kalit, karta raqami, CVV, SMS-kod yoki parolni чатга юборманг. Merchant secret'лар фақат Supabase Dashboard → Edge Functions → Secrets орқали киритилади.
