# راهنمای پیامک رایگان (SMS OTP)

این پلتفرم از ثبت‌نام با شماره موبایل + کد یک‌بارمصرف پیامکی (OTP) پشتیبانی می‌کند.

## وضعیت فعلی (نسخه نمایشی)

صفحه `signup.html` جریان کامل را دارد اما **OTP را سمت مرورگر شبیه‌سازی می‌کند**
(کد تصادفی تولید و در همان صفحه به‌عنوان «پیامک دمو» نمایش داده می‌شود).
هیچ پیامکی واقعی ارسال نمی‌شود و هیچ هزینه‌ای ندارد.

## فعال‌سازی پیامک واقعی (رایگان)

### ۱) سرویس پیامکی با پلن رایگان انتخاب کنید

| سرویس | پلن رایگان | لینک |
|---|---|---|
| Kavenegar | اعتبار اولیه آزمایشی | kavenegar.com |
| SMS.ir | خط خدماتی + اعتبار آزمایشی | sms.ir |
| Ghasedak | اعتبار آزمایشی | ghasedak.ir |

> برای ارسال انبوه/تجاری بعداً شارژ می‌شود؛ برای پایلوت و تست اولیه رایگان است.

### ۲) Worker رایگان Cloudflare را بالا بیاورید (۵ دقیقه)

1. در [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Worker** (نام: `nsr-sms`)
2. محتوای `assets/docs/sms-worker.example.js` را در ویرایشگر Paste کنید → **Deploy**
3. **Settings → Variables** این متغیرها را بسازید:
   - `SMS_PROVIDER` = `kavenegar` (یا `smsir` / `ghasedak`)
   - `SMS_API_KEY` = کلید API از پنل سرویس پیامکی
   - `SMS_SENDER` = شماره خط پیامکی
4. یک **KV namespace** بسازید و با نام `OTP_KV` به Worker وصل کنید (رایگان؛ برای ذخیره کد با TTL ۲ دقیقه و rate-limit)
5. آدرس Worker را نگه دارید: `https://nsr-sms.<account>.workers.dev`

پلن رایگان Cloudflare Workers: **۱۰۰٬۰۰۰ درخواست در روز** — برای پایلوت کاملاً کافی است.

### ۳) اتصال سایت به Worker

در `assets/js/app.js` تابع `SU.send()` را چنین تغییر دهید:

```js
async send() {
  const val = $("#suPhone").value.replace(/\D/g, "");
  const r = await fetch("https://nsr-sms.<account>.workers.dev/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: val }),
  });
  const j = await r.json();
  if (!j.ok) { /* خطا را نمایش بده */ return; }
  // سپس مرحله ۲؛ کاربر کد پیامک‌شده را وارد می‌کند و SU.verify() به /verify زده می‌شود
}
```

APIهای Worker:
- `POST /send` — بدنه `{ phone }` → `{ ok: true }` (کد با TTL ۲ دقیقه ذخیره و پیامک می‌شود)
- `POST /verify` — بدنه `{ phone, code }` → `{ ok: true }` یا `{ ok: false, error: "wrong_code" }`

### ۴) امنیت (برای نسخه عملیاتی)

- `Access-Control-Allow-Origin` را به دامنه خودتان محدود کنید
- Rate-limit در Worker پیاده شده است (۵ پیامک در ساعت per شماره)
- بعد از تأیید موفق، یک session ایمن (JWT یا کوکی HttpOnly) صادر کنید

## هزینه‌ها

| سرویس | هزینه |
|---|---|
| میزبانی سایت (GitHub Pages) | رایگان |
| Worker (Cloudflare) | رایگان (تا ۱۰۰k/روز) |
| KV (Cloudflare) | رایگان (تا ۱۰۰k خواندن/روز) |
| SMS | اعتبار آزمایشی رایگان اولیه؛ سپس نرخی است |
