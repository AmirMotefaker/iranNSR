# پلتفرم جامع مشاوران نصر — NSR Consultants Platform

نخستین پلتفرم ملی مشاوران فناوری اطلاعات دارای پروانه سازمان نظام صنفی رایانه‌ای کشور (نصر).

**🟢 آنلاین:** <https://amirmotefaker.github.io/iranNSR/>

## ویژگی‌های نسخه ۱.۱

- 🌐 **دو زبانه فارسی/انگلیسی** — تغییر زبان با یک کلیک + RTL/LTR خودکار
- 🌙 **دارک مود / لایت / پیروی سیستم** — سه حالت، ذخیره‌شده، بدون فلش تم
- 📱 **ثبت‌نام با موبایل + کد تأیید پیامکی (OTP)** — `signup.html` + [Worker آماده Cloudflare](assets/docs/sms-worker.example.js)
- 🎨 **لوگوی رسمی سازمان** — بدون متن، پس‌زمینه شفاف + favicon/manifest
- 📄 سند پژوهش راهبردی ۱۹ صفحه‌ای (Word/PDF) قابل دانلود

## صفحات سایت

| صفحه | فایل |
|---|---|
| خانه (دموی تطبیق هوشمند) | `index.html` |
| دایرکتوری مشاوران (فیلترپذیر) | `directory.html` |
| ماژول‌های پلتفرم | `modules.html` |
| سند پژوهش (+دانلود) | `research.html` |
| نقشه راه ۲۳ ماهه | `roadmap.html` |
| پرسش‌های متداول | `faq.html` |
| ثبت‌نام با OTP پیامکی | `signup.html` |
| ۴۰۴ | `404.html` |

## ساختار

```
iranNSR/
├── index.html ... 404.html     ← ۸ صفحه (دوزبانه)
├── site.webmanifest            ← PWA manifest
├── assets/
│   ├── css/style.css           ← RTL/LTR + دارک/لایت + پالت سبز برند
│   ├── js/i18n.js              ← دیکشنری کامل فارسی/انگلیسی
│   ├── js/app.js               ← تم/زبان/دایرکتوری/OTP
│   ├── img/logo.png + favicon‌ها
│   └── docs/
│       ├── سند پژوهش (docx/pdf)
│       ├── SMS-SETUP.md        ← راهنمای فعال‌سازی پیامک رایگان
│       └── sms-worker.example.js
```

## میزبانی و زیرساخت (کاملاً رایگان)

| بخش | سرویس | هزینه |
|---|---|---|
| سایت استاتیک | GitHub Pages | رایگان |
| انتشار خودکار | GitHub Actions (`deploy.yml`) | رایگان |
| Worker OTP (اختیاری عملیاتی) | Cloudflare Workers | رایگان تا ۱۰۰k/روز |
| KV ذخیره OTP | Cloudflare KV | رایگان |
| پیامک | Kavenegar / SMS.ir / Ghasedak | اعتبار آزمایشی اولیه |

راهنمای فعال‌سازی پیامک واقعی: [`assets/docs/SMS-SETUP.md`](assets/docs/SMS-SETUP.md)

## فعال‌سازی GitHub Pages (یک بار)

اگر Pages غیرفعال است: **Settings → Pages → Source: GitHub Actions**
— workflow موجود با هر پوش سایت را منتشر می‌کند.

## وضعیت

نسخه ۱.۱ — نمایش عمومی (Public Showcase) با دوزبانه/دارک‌مود/ثبت‌نام.
فاز بعدی: MVP پایلوت استان قزوین. تاریخچه تغییرات: [`CHANGELOG.md`](CHANGELOG.md)

## مجوز

محتوای آموزشی و پژوهشی — © ۱۴۰۵ شاخه مشاوران نصر.
