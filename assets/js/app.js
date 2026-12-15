/* پلتفرم جامع مشاوران نصر — منطق سمت کاربر v2 (زبان/تم/دایرکتوری/OTP) */
"use strict";

/* ---------- helpers ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* ---------- theme (dark / light / system) ---------- */
const MODE_KEY = "nsr_mode"; // 'system' | 'dark' | 'light' (user's explicit choice)
function applyTheme() {
  const mode = store.get(MODE_KEY, "system");
  let theme;
  if (mode === "dark" || mode === "light") theme = mode;
  else theme = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  return theme;
}
function cycleTheme() {
  // order: system -> light -> dark -> back to system
  const cur = store.get(MODE_KEY, "system");
  const next = cur === "system" ? "light" : cur === "light" ? "dark" : "system";
  store.set(MODE_KEY, next);
  applyTheme();
  return next;
}
if (window.matchMedia) {
  try { window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (store.get(MODE_KEY, "system") === "system") applyTheme(); }); } catch (e) {}
}
applyTheme();

/* ---------- language (fa / en) ---------- */
const LANG_KEY = "nsr_lang";
function curLang() { return store.get(LANG_KEY, "fa"); }
function t(key) { const L = I18N[curLang()]; return L[key] !== undefined ? L[key] : I18N.fa[key]; }
function applyLang() {
  const lang = curLang();
  const L = I18N[lang];
  document.documentElement.setAttribute("lang", lang);
  document.documentElement.setAttribute("dir", L.dir);
  $$("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    const v = L[k] !== undefined ? L[k] : I18N.fa[k];
    if (typeof v === "string") el.textContent = v;
  });
  $$("[data-i18n-ph]").forEach(el => {
    const k = el.getAttribute("data-i18n-ph");
    const v = L[k] !== undefined ? L[k] : I18N.fa[k];
    if (typeof v === "string") el.setAttribute("placeholder", v);
  });
  const pageTitle = { home: "pgTitleHome", directory: "pgTitleDir", modules: "pgTitleMods", research: "pgTitleRes", roadmap: "pgTitleRoad", faq: "pgTitleFaq", signup: "pgTitleSu", nf: "pgTitleNf" };
  const pk = pageTitle[document.body.dataset.page || "home"];
  if (pk && L[pk]) document.title = L[pk];
  // re-render dynamic areas
  if (document.getElementById("directory")) renderDirectory();
  if (document.getElementById("result") && document.getElementById("result").classList.contains("show")) matchDemo(true);
}
function toggleLang() {
  const next = curLang() === "fa" ? "en" : "fa";
  store.set(LANG_KEY, next);
  applyLang();
  return next;
}

/* ---------- consultants (sample data) ---------- */
function consultants() {
  const L = I18N[curLang()];
  const mk = (id, nameK, ini, grade, fieldK, subs, provK, years, projects, rating, mentor) => ({
    id, name: L[nameK], ini, grade, field: L[fieldK],
    subs: subs.map(s => L[s]), province: L[provK], years, projects, rating, mentor
  });
  return [
    mk(1, "c1n", "م.ع", 1, "fInfra", ["s1a","s1b","s1c"], "pQaz", 15, 42, 4.9, true),
    mk(2, "c2n", "س.ک", 1, "fSoft", ["s2a","s2b"], "pTeh", 18, 55, 4.8, true),
    mk(3, "c3n", "ر.م", 2, "fInfra", ["s3a","s3b"], "pQaz", 11, 27, 4.7, true),
    mk(4, "c4n", "ن.ح", 2, "fMgmt", ["s4a","s4b"], "pTeh", 9, 19, 4.6, false),
    mk(5, "c5n", "ع.ب", 2, "fSoft", ["s5a","s5b"], "pEsf", 12, 31, 4.7, true),
    mk(6, "c6n", "ف.پ", 3, "fHard", ["s6a","s6b"], "pQaz", 5, 8, 4.4, false),
    mk(7, "c7n", "م.د", 3, "fInfra", ["s7a","s7b"], "pGil", 6, 11, 4.5, false),
    mk(8, "c8n", "ه.س", 2, "fMgmt", ["s8a","s8b"], "pAlb", 10, 24, 4.6, false),
    mk(9, "c9n", "ک.ط", 1, "fSec", ["s9a","s9b"], "pTeh", 16, 38, 4.9, true),
    mk(10, "c10n", "ی.ن", 3, "fSoft", ["s10a","s10b"], "pQaz", 4, 6, 4.3, false),
    mk(11, "c11n", "ب.ق", 2, "fSec", ["s11a","s11b"], "pFrs", 8, 15, 4.5, false),
    mk(12, "c12n", "ل.و", 1, "fAI", ["s12a","s12b"], "pTeh", 14, 29, 4.8, true),
  ];
}
const faDigits = n => curLang() === "fa" ? String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n);
function consultantCard(c) {
  const L = I18N[curLang()];
  return `<div class="m-card">
    <div class="av">${c.ini}</div>
    <div>
      <div class="nm">${c.name} — ${L.gTxt(c.grade)}</div>
      <div class="meta">${c.field} • ${L.years(faDigits(c.years))} • ${L.projs(faDigits(c.projects))} • ${L.rating(c.rating)} • ${c.province}</div>
      <div class="badges">
        ${c.grade === 1 ? `<span class="badge g1">${L.mentor1}</span>` : ""}
        ${c.grade <= 2 && c.mentor ? `<span class="badge g2">${L.mentor2}</span>` : ""}
        <span class="badge cert">${L.certOk}</span>
      </div>
      <div class="meta" style="margin-top:4px">${L.skills}${c.subs.join(curLang() === "fa" ? "، " : ", ")}</div>
    </div>
  </div>`;
}

/* ---------- match demo (home) ---------- */
function matchDemo(instant) {
  const L = I18N[curLang()];
  const f = $("#dmField") ? $("#dmField").value : "fInfra";
  const g = $("#dmGrade") ? parseInt($("#dmGrade").value, 10) : 2;
  const p = $("#dmProv") ? $("#dmProv").value : "all";
  const r = $("#result"), b = $("#matchBtn");
  if (!r || !b) return;
  // انتخاب‌ها مقدارهای کلیدی دارند: fInfra/fSoft/... ، pQaz/... ، all ، 1/2/3
  const list = consultants().filter(c => c.grade <= g && (p === "all" || c.province === L[p]))
    .filter(c => f === "all" || c.field === L[f])
    .sort((a, b2) => b2.rating - a.rating).slice(0, 3);
  const render = () => {
    r.innerHTML = `<div class="rt">${L.matchOk(list.length)}</div>` +
      (list.length ? list.map(consultantCard).join("") : `<p style="font-size:.85rem;color:var(--muted)">${L.noMatch}</p>`) +
      `<p style="font-size:.72rem;color:var(--muted)">${L.demoNote}</p>`;
    r.classList.add("show");
    b.textContent = L.matchBtn;
  };
  if (instant) { render(); return; }
  b.textContent = L.matching;
  setTimeout(render, 650);
}

/* ---------- directory ---------- */
function renderDirectory() {
  const host = $("#directory");
  if (!host) return;
  const L = I18N[curLang()];
  const q = ($("#dirQ") ? $("#dirQ").value : "").trim();
  const f = $("#dirField") ? $("#dirField").value : "all";
  const g = $("#dirGrade") ? $("#dirGrade").value : "all";
  const p = $("#dirProv") ? $("#dirProv").value : "all";
  const list = consultants().filter(c => {
    if (g !== "all" && String(c.grade) !== g) return false;
    if (p !== "all" && c.province !== L[p]) return false;
    if (f !== "all" && c.field !== L[f]) return false;
    if (q) {
      const hay = (c.name + " " + c.field + " " + c.subs.join(" ") + " " + c.province);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const cnt = $("#dirCount");
  if (cnt) cnt.textContent = L.found(list.length);
  host.innerHTML = list.length ? list.map(consultantCard).join("")
    : `<p style="padding:20px;color:var(--muted);font-size:.9rem">${L.dirNoRes}</p>`;
}

/* ---------- signup (SMS OTP flow) ---------- */
const SU = {
  code: "", phone: "", timer: null, left: 0,
  send() {
    const L = I18N[curLang()];
    const inp = $("#suPhone");
    const err = $("#suErr");
    err.classList.remove("show");
    const val = (inp.value || "").replace(/\D/g, "");
    if (!/^09\d{9}$/.test(val)) { err.textContent = L.suErrPhone; err.classList.add("show"); return; }
    SU.phone = val;
    const btn = $("#suSendBtn");
    btn.textContent = L.suSending; btn.disabled = true;
    setTimeout(() => {
      // دمو: کد ۶ رقمی تولید و «پیامک» می‌شود (عملیاتی: POST به Worker و سرویس پیامکی Kavenegar/SMS.ir)
      SU.code = String(Math.floor(100000 + Math.random() * 900000));
      const dn = $("#demoCode");
      if (dn) dn.textContent = SU.code;
      btn.textContent = L.suSend; btn.disabled = false;
      SU.showStep(2);
      SU.startTimer(120);
    }, 900);
  },
  startTimer(sec) {
    const L = I18N[curLang()];
    SU.left = sec;
    const el = $("#suTimer"), res = $("#suResend");
    if (res) res.style.display = "none";
    if (SU.timer) clearInterval(SU.timer);
    const draw = () => {
      if (!el) return;
      if (SU.left <= 0) {
        el.textContent = "";
        if (res) res.style.display = "inline";
        if (SU.timer) clearInterval(SU.timer);
        return;
      }
      el.textContent = L.suTimer + SU.left + L.suSec;
    };
    draw();
    SU.timer = setInterval(() => { SU.left--; draw(); }, 1000);
  },
  verify() {
    const L = I18N[curLang()];
    const err = $("#suErr");
    err.classList.remove("show");
    const entered = $$(".otp-box").map(b => b.value).join("");
    if (entered.length !== 6) { err.textContent = L.suErrOtp; err.classList.add("show"); return; }
    const btn = $("#suVerifyBtn");
    btn.textContent = L.suVerifying; btn.disabled = true;
    setTimeout(() => {
      if (entered !== SU.code) {
        btn.textContent = L.suVerify; btn.disabled = false;
        err.textContent = L.suErrOtp; err.classList.add("show");
        return;
      }
      btn.textContent = L.suVerify; btn.disabled = false;
      SU.showStep(3);
    }, 800);
  },
  finish() {
    const L = I18N[curLang()];
    const btn = $("#suFinishBtn");
    btn.textContent = L.suFinishing; btn.disabled = true;
    setTimeout(() => {
      // دمو: در نسخه عملیاتی داده‌ها به Worker/دیتابیس ارسال می‌شود
      const name = $("#suName").value || "—";
      const role = $("#suRole").value;
      console.log("signup payload (demo):", { phone: SU.phone, name, role, lang: curLang() });
      btn.textContent = L.suFinish; btn.disabled = false;
      SU.showStep(4);
    }, 900);
  },
  showStep(n) {
    for (let i = 1; i <= 4; i++) {
      const s = document.getElementById("suStep" + i);
      if (s) s.style.display = (i === n) ? "block" : "none";
    }
    $$(".su-steps .st").forEach((el, idx) => {
      el.classList.toggle("on", idx < n);
      el.classList.toggle("cur", idx === n - 1);
    });
  },
  bindOtp() {
    const boxes = $$(".otp-box");
    boxes.forEach((b, i) => {
      b.addEventListener("input", () => {
        b.value = b.value.replace(/\D/g, "").slice(0, 1);
        if (b.value && i < boxes.length - 1) boxes[i + 1].focus();
      });
      b.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !b.value && i > 0) boxes[i - 1].focus();
      });
      b.addEventListener("paste", (e) => {
        e.preventDefault();
        const d = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
        d.split("").forEach((ch, j) => { if (boxes[j]) boxes[j].value = ch; });
        if (d.length) boxes[Math.min(d.length, 5)].focus();
      });
    });
  }
};

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  applyLang();
  const themeBtn = $("#themeBtn");
  if (themeBtn) themeBtn.addEventListener("click", () => { cycleTheme(); });
  const langBtn = $("#langBtn");
  if (langBtn) langBtn.addEventListener("click", () => { toggleLang(); });
  if (document.body.dataset.page === "signup") { SU.bindOtp(); SU.showStep(1); }
  if ($("#directory")) renderDirectory();
});
