# پلتفرم جامع مشاوران نصر — NSCR Consultants Platform

نخستین پلتفرم ملی مشاوران فناوری اطلاعات دارای پروانه سازمان نظام صنفی رایانه‌ای کشور (نصر).

## صفحات سایت

| صفحه | فایل | توضیح |
|---|---|---|
| خانه | `index.html` | معرفی، دموی تطبیق هوشمند، مسیر همکاری، مقایسه |
| دایرکتوری مشاوران | `directory.html` | جست‌وجو و فیلتر مشاوران (رشته/رتبه/استان) |
| ماژول‌های پلتفرم | `modules.html` | معماری هفت‌ماژولی |
| سند پژوهش | `research.html` | خلاصه پژوهش + دانلود سند کامل |
| نقشه راه | `roadmap.html` | سه فاز ۲۳ ماهه + KPI |
| پرسش‌های متداول | `faq.html` | پرسش‌های مدیران و اعضا |

## ساختار

```
iranNSR/
├── index.html
├── directory.html
├── modules.html
├── research.html
├── roadmap.html
├── faq.html
├── 404.html
├── assets/
│   ├── css/style.css
│   ├── js/app.js
│   └── docs/NSCR-Consultants-Platform-Research.docx|pdf
```

## میزبانی

سایت کاملاً استاتیک است و رایگان روی **GitHub Pages** میزبانی می‌شود
(branch `main` / پوشه ریشه).

## وضعیت

نسخه فعلی: **نمایش عمومی** (Public Showcase) — معماری، دایرکتوری نمونه و سند پژوهش.
فاز بعدی: MVP پایلوت استان قزوین.

## مجوز

محتوای آموزشی و پژوهشی — © ۱۴۰۵ شاخه مشاوران نصر.


## فعال‌سازی GitHub Pages (یک بار، ۲۰ ثانیه)

سایت آماده است؛ فقط کافی است Pages روشن شود:

1. به صفحه ریپو بروید: **https://github.com/AmirMotefaker/iranNSR/settings/pages**
2. بخش **Build and deployment → Source** را روی **GitHub Actions** بگذارید.
3. از آن پس، workflow `.github/workflows/deploy.yml` خودش با هر پوش سایت را منتشر می‌کند.

آدرس سایت پس از فعال‌سازی: **https://amirmotefaker.github.io/iranNSR/**

> اگر پیام «workflow با موفقیت اجرا شد» را در تب Actions دیدید اما سایت ۴۰۴ داد،
> چند دقیقه صبر کنید و ری‌فرش کنید.
