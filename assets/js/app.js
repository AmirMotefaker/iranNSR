/* پلتفرم جامع مشاوران نصر — منطق سمت کاربر (داده نمونه) */
"use strict";

/* داده نمونه — در نسخه عملیاتی از API/System جایگزین می‌شود */
const CONSULTANTS = [
  { id: 1, name: "مشاور نمونه ۱", ini: "م.ع", grade: 1, field: "زیرساخت و شبکه", sub: ["امنیت شبکه", "مجازی‌سازی", "مراکز داده"], province: "قزوین", years: 15, projects: 42, rating: 4.9, mentor: true },
  { id: 2, name: "مشاور نمونه ۲", ini: "س.ک", grade: 1, field: "نرم‌افزار", sub: ["معماری نرم‌افزار", "تحول دیجیتال"], province: "تهران", years: 18, projects: 55, rating: 4.8, mentor: true },
  { id: 3, name: "مشاور نمونه ۳", ini: "ر.م", grade: 2, field: "زیرساخت و شبکه", sub: ["شبکه‌های داده", "فیبر نوری"], province: "قزوین", years: 11, projects: 27, rating: 4.7, mentor: true },
  { id: 4, name: "مشاور نمونه ۴", ini: "ن.ح", grade: 2, field: "مشاوره مدیریت و تحول دیجیتال", sub: ["استراتژی فناوری", "سنجش بلوغ دیجیتال"], province: "تهران", years: 9, projects: 19, rating: 4.6, mentor: false },
  { id: 5, name: "مشاور نمونه ۵", ini: "ع.ب", grade: 2, field: "نرم‌افزار", sub: ["ارزیابی طرح‌های نرم‌افزاری", "حاکمیت داده"], province: "اصفهان", years: 12, projects: 31, rating: 4.7, mentor: true },
  { id: 6, name: "مشاور نمونه ۶", ini: "ف.پ", grade: 3, field: "سخت‌افزار و زیرساخت", sub: ["پایش تصویری", "راهکارهای ذخیره‌سازی"], province: "قزوین", years: 5, projects: 8, rating: 4.4, mentor: false },
  { id: 7, name: "مشاور نمونه ۷", ini: "م.د", grade: 3, field: "زیرساخت و شبکه", sub: ["شبکه‌های محلی", "بی‌سیم"], province: "گیلان", years: 6, projects: 11, rating: 4.5, mentor: false },
  { id: 8, name: "مشاور نمونه ۸", ini: "ه.س", grade: 2, field: "مشاوره مدیریت و تحول دیجیتال", sub: ["مدیریت پروژه فاوا", "ناظر فنی"], province: "البرز", years: 10, projects: 24, rating: 4.6, mentor: false },
  { id: 9, name: "مشاور نمونه ۹", ini: "ک.ط", grade: 1, field: "امنیت اطلاعات", sub: ["ارزیابی امنیت", "حاکمیت امنیت"], province: "تهران", years: 16, projects: 38, rating: 4.9, mentor: true },
  { id: 10, name: "مشاور نمونه ۱۰", ini: "ی.ن", grade: 3, field: "نرم‌افزار", sub: ["توسعه وب", "آزمون نرم‌افزار"], province: "قزوین", years: 4, projects: 6, rating: 4.3, mentor: false },
  { id: 11, name: "مشاور نمونه ۱۱", ini: "ب.ق", grade: 2, field: "امنیت اطلاعات", sub: ["پایش رخداد", "واکنش به حادثه"], province: "فارس", years: 8, projects: 15, rating: 4.5, mentor: false },
  { id: 12, name: "مشاور نمونه ۱۲", ini: "ل.و", grade: 1, field: "هوش مصنوعی و تحلیل داده", sub: ["تحلیل داده سازمانی", "راهبرد هوش مصنوعی"], province: "تهران", years: 14, projects: 29, rating: 4.8, mentor: true },
];

const FIELDS = ["همه رشته‌ها", "نرم‌افزار", "زیرساخت و شبکه", "سخت‌افزار و زیرساخت", "مشاوره مدیریت و تحول دیجیتال", "امنیت اطلاعات", "هوش مصنوعی و تحلیل داده"];
const PROVINCES = ["همه استان‌ها", "تهران", "قزوین", "اصفهان", "البرز", "گیلان", "فارس"];

/* ساخت کارت مشاور */
function consultantCard(c) {
  const gTxt = c.grade === 1 ? "رتبه ۱" : c.grade === 2 ? "رتبه ۲" : "رتبه ۳";
  return `<div class="m-card">
    <div class="av">${c.ini}</div>
    <div>
      <div class="nm">${c.name} — ${gTxt}</div>
      <div class="meta">${c.field} • ${c.years} سال سابقه • ${c.projects} پرونده • امتیاز ${c.rating} از ۵ • ${c.province}</div>
      <div class="badges">
        ${c.grade === 1 ? '<span class="badge g1">استاد راهنما</span>' : ""}
        ${c.grade <= 2 && c.mentor ? '<span class="badge g2">منتور فعال</span>' : ""}
        <span class="badge cert">پروانه معتبر</span>
      </div>
      <div class="meta" style="margin-top:4px">تخصص‌ها: ${c.sub.join("، ")}</div>
    </div>
  </div>`;
}

/* دموی تطبیق صفحه اصلی */
function matchDemo() {
  const f = document.getElementById("dmField") ? document.getElementById("dmField").value : "زیرساخت و شبکه";
  const g = document.getElementById("dmGrade") ? parseInt(document.getElementById("dmGrade").value, 10) : 2;
  const p = document.getElementById("dmProv") ? document.getElementById("dmProv").value : "همه استان‌ها";
  const r = document.getElementById("result");
  const b = document.getElementById("matchBtn");
  if (!r || !b) return;
  b.textContent = "در حال تطبیق…";
  setTimeout(() => {
    let list = CONSULTANTS.filter(c => c.grade <= g && (p === "همه استان‌ها" || c.province === p));
    if (f !== "همه رشته‌ها") {
      const main = list.filter(c => c.field === f);
      const sub = list.filter(c => c.sub.some(s => f.includes(s.split(" ")[0])) && c.field !== f);
      list = main.concat(sub);
    }
    list = list.sort((a, b2) => b2.rating - a.rating).slice(0, 3);
    r.innerHTML = `<div class="rt">✓ ${list.length} مشاور منطبق در ۰٫۸ ثانیه — مرتب بر پایه امتیاز</div>` +
      (list.length ? list.map(consultantCard).join("") : "<p style='font-size:.85rem;color:var(--muted)'>با این فیلترها نمونه‌ای نبود؛ فیلترها را بازتر کنید.</p>") +
      `<p style="font-size:.72rem;color:var(--muted)">نمایش دمو — داده‌های نمونه؛ در نسخه عملیاتی به دایرکتوری واقعی اعضا متصل است.</p>`;
    r.classList.add("show");
    b.textContent = "تطبیق هوشمند مشاور";
    if (document.getElementById("dmProv") && document.getElementById("dmProv").dataset.scroll) {
      r.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, 650);
}

/* دایرکتوری کامل با فیلتر */
function renderDirectory() {
  const host = document.getElementById("directory");
  if (!host) return;
  const q = (document.getElementById("dirQ") ? document.getElementById("dirQ").value : "").trim();
  const f = document.getElementById("dirField") ? document.getElementById("dirField").value : "همه رشته‌ها";
  const g = document.getElementById("dirGrade") ? document.getElementById("dirGrade").value : "همه رتبه‌ها";
  const p = document.getElementById("dirProv") ? document.getElementById("dirProv").value : "همه استان‌ها";
  let list = CONSULTANTS.filter(c => {
    if (g !== "همه رتبه‌ها" && "رتبه " + c.grade !== g) return false;
    if (p !== "همه استان‌ها" && c.province !== p) return false;
    if (f !== "همه رشته‌ها" && c.field !== f) return false;
    if (q) {
      const hay = (c.name + " " + c.field + " " + c.sub.join(" ") + " " + c.province);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  document.getElementById("dirCount").textContent = list.length + " مشاور یافت شد (داده نمونه)";
  host.innerHTML = list.length
    ? list.map(consultantCard).join("")
    : `<p style="padding:20px;color:var(--muted);font-size:.9rem">با این فیلترها مشاوری یافت نشد.</p>`;
}

/* سال جلالی */
function faYear() { return "۱۴۰۵"; }
document.addEventListener("DOMContentLoaded", () => {
  const y = document.querySelectorAll(".faYear");
  y.forEach(e => e.textContent = faYear());
  if (document.getElementById("directory")) renderDirectory();
});
