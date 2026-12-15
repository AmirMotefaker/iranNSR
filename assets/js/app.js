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
  const pageTitle = { home: "pgTitleHome", directory: "pgTitleDir", modules: "pgTitleMods", research: "pgTitleRes", roadmap: "pgTitleRoad", faq: "pgTitleFaq", signup: "pgTitleSu", nf: "pgTitleNf", why: "pgTitleWhy", news: "pgTitleNews" };
  const pk = pageTitle[document.body.dataset.page || "home"];
  if (pk && L[pk]) document.title = L[pk];
  // re-render dynamic areas
  if (document.getElementById("directory")) renderDirectory();
  if (document.getElementById("newsGrid")) renderNews();
  if (document.getElementById("latestNews")) renderLatestNews();
  if (document.getElementById("result") && document.getElementById("result").classList.contains("show")) matchDemo(true);
}
function toggleLang() {
  const next = curLang() === "fa" ? "en" : "fa";
  store.set(LANG_KEY, next);
  applyLang();
  return next;
}

/* ---------- consultants (real data from NSR consultants-branch portal) ---------- */
const FIELD_FA = { "fHard": null }; // fields stored directly in fa text
function allMembers() {
  const lang = curLang();
  // ذخیره‌های محلی کاربر + داده رسمی
  const mine = myMembers().map(m => ({
    n: m.n, g: m.g, f: m.f, fe: m.fe, s: m.s, g2: m.g2 || "", p: m.p, ap: false, mine: true
  }));
  return MEMBERS.concat(mine);
}
function memberCard(m) {
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const field = isFa ? m.f : (m.fe || m.f);
  const prov = L[m.p] || m.p;
  const ini = m.n.trim().split(/\s+/).slice(0, 2).map(x => x[0]).join(". ");
  const skills = m.s ? m.s.split("|").filter(Boolean) : [];
  return `<div class="m-card">
    <div class="av">${ini}</div>
    <div style="flex:1">
      <div class="nm">${m.n} — ${L.gTxt(m.g)} ${m.mine ? '<span class="member-badge-user">' + L.amYour + '</span>' : ''}</div>
      <div class="meta">${field}${m.ap && isFa ? " (تقریبی)" : ""} • ${prov}</div>
      ${m.g2 ? `<div class="meta">${isFa ? "گرایش رتبه ۲: " + m.g2.split("|").join("، ") : "Grade-2 tracks: " + m.g2.split("|").join(", ")}</div>` : ""}
      ${skills.length ? `<div class="meta" style="margin-top:4px">${L.skills}${skills.join(isFa ? "، " : ", ")}</div>` : ""}
    </div>
  </div>`;
}

/* ---------- match demo (home) ---------- */
function matchDemo(instant) {
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const f = $("#dmField") ? $("#dmField").value : "fInfra";
  const g = $("#dmGrade") ? parseInt($("#dmGrade").value, 10) : 2;
  const r = $("#result"), b = $("#matchBtn");
  if (!r || !b) return;
  const FIELD_KEY = { fInfra: "شبکه و اینترنت", fSoft: "نرم‌افزار", fMgmt: "مشاوره مدیریت و آموزش", fHard: "سخت‌افزار و مشاوره زیرساخت" };
  const list = allMembers()
    .filter(m => m.g <= g && (f === "all" || m.f === FIELD_KEY[f] || (f === "fSoft" && m.f === "نرم افزار")))
    .slice(0, 3);
  const render = () => {
    r.innerHTML = `<div class="rt">${L.matchOk(list.length)}</div>` +
      (list.length ? list.map(memberCard).join("") : `<p style="font-size:.85rem;color:var(--muted)">${L.noMatch}</p>`) +
      `<p style="font-size:.72rem;color:var(--muted)">${L.demoNote}</p>`;
    r.classList.add("show");
    b.textContent = L.matchBtn;
  };
  if (instant) { render(); return; }
  b.textContent = L.matching;
  setTimeout(render, 650);
}

/* ---------- directory (real members) ---------- */
const DIR_FIELDS = ["fInfra", "fSoft", "fMgmt", "fHard"];
function renderDirectory() {
  const host = $("#directory");
  if (!host) return;
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const q = ($("#dirQ") ? $("#dirQ").value : "").trim();
  const f = $("#dirField") ? $("#dirField").value : "all";
  const g = $("#dirGrade") ? $("#dirGrade").value : "all";
  const p = $("#dirProv") ? $("#dirProv").value : "all";
  const FIELD_KEY = { fInfra: "شبکه و اینترنت", fSoft: "نرم‌افزار", fMgmt: "مشاوره مدیریت و آموزش", fHard: "سخت‌افزار و مشاوره زیرساخت" };
  const list = allMembers().filter(m => {
    if (g !== "all" && String(m.g) !== g) return false;
    if (p !== "all" && m.p !== p) return false;
    if (f !== "all" && m.f !== FIELD_KEY[f] && !(f === "fSoft" && m.f === "نرم افزار")) return false;
    if (q) {
      const hay = (m.n + " " + m.f + " " + (m.s || "").replace(/\|/g, " ") + " " + (L[m.p] || ""));
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const cnt = $("#dirCount");
  if (cnt) cnt.textContent = L.found(list.length);
  host.innerHTML = list.length ? list.map(memberCard).join("")
    : `<p style="padding:20px;color:var(--muted);font-size:.9rem">${L.dirNoRes}</p>`;
  // آمار سرصفحه دایرکتوری
  const st = $("#dirStatsLine");
  if (st) {
    const all = allMembers();
    const provs = new Set(all.map(m => m.p));
    st.textContent = L.dirStatsT(isFa ? "۷۴" : "74", isFa ? "۴" : "4", String(provs.size || 1));
  }
}

/* ---------- add member ---------- */
const AM = {
  add() {
    const L = I18N[curLang()];
    const name = ($("#amName") ? $("#amName").value : "").trim();
    if (!name) { AM.err(L.amErrName); return; }
    const dup = allMembers().some(m => m.n === name);
    if (dup) { AM.err(L.amErrDup); return; }
    const f = $("#amField") ? $("#amField").value : "fInfra";
    const FIELD_KEY = { fInfra: "شبکه و اینترنت", fSoft: "نرم‌افزار", fMgmt: "مشاوره مدیریت و آموزش", fHard: "سخت‌افزار و مشاوره زیرساخت" };
    const FIELD_EN = { fInfra: "Networks & Internet", fSoft: "Software", fMgmt: "Management Consulting & Training", fHard: "Hardware & Infrastructure" };
    const g = parseInt($("#amGrade") ? $("#amGrade").value : "3", 10) || 3;
    const p = $("#amProv") ? $("#amProv").value : "pTeh";
    const skills = ($("#amSkills") ? $("#amSkills").value : "").split(/[،,]/).map(s => s.trim()).filter(Boolean).join("|");
    const btn = $("#amAddBtn");
    btn.textContent = L.amAdding; btn.disabled = true;
    setTimeout(() => {
      addMyMember({ n: name, g: g, f: FIELD_KEY[f], fe: FIELD_EN[f], s: skills, g2: "", p: p });
      btn.textContent = L.amAdd; btn.disabled = false;
      AM.ok(L.amOk);
      renderDirectory();
      if ($("#amName")) $("#amName").value = "";
      if ($("#amSkills")) $("#amSkills").value = "";
    }, 600);
  },
  reset() {
    const L = I18N[curLang()];
    resetMyMembers();
    AM.ok(L.amResetDone);
    renderDirectory();
  },
  err(msg) { AM._show(msg, false); },
  ok(msg) { AM._show(msg, true); },
  _show(msg, okk) {
    const el = $("#amMsg");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    el.style.background = okk ? "#E9F6EF" : "#FDEDEA";
    el.style.color = okk ? "var(--ok)" : "var(--bad)";
    clearTimeout(AM._tm);
    AM._tm = setTimeout(() => { el.style.display = "none"; }, 5000);
  }
};

/* ---------- news ---------- */
function newsCatKey(c) { return { news: "newsCatNews", events: "newsCatEvents", tinet: "newsCatTinet", training: "newsCatTraining", org: "newsCatOrg" }[c] || "newsCatNews"; }
function renderNews() {
  const host = $("#newsGrid");
  if (!host) return;
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const cat = window._newsCat || "all";
  const list = NEWS.filter(n => cat === "all" || n.cat === cat);
  host.innerHTML = list.map(n => `<div class="news-card fade-up">
    <div class="nc-top">
      <span class="news-cat">${L[newsCatKey(n.cat)]}</span>
      <span class="news-date">${n.date}</span>
    </div>
    <h3>${isFa ? n.titleFa : n.titleEn}</h3>
    <p>${isFa ? n.exFa : n.exEn}</p>
    <div class="src">${L.newsSrc} — <a href="${n.url}" target="_blank" rel="noopener">${L.newsView}</a></div>
  </div>`).join("");
  const cnt = $("#newsCount");
  if (cnt) cnt.textContent = list.length + (isFa ? " خبر" : " stories");
}
function filterNews(cat) {
  window._newsCat = cat;
  $$(".cat-chip").forEach(c => c.classList.toggle("on", c.dataset.cat === cat));
  renderNews();
}
function renderLatestNews() {
  const host = $("#latestNews");
  if (!host) return;
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const list = NEWS.slice(0, 3);
  host.innerHTML = list.map(n => `<a class="news-card" style="text-decoration:none;display:flex" href="news.html" >
    <div style="flex:1">
      <div class="nc-top"><span class="news-cat">${L[newsCatKey(n.cat)]}</span><span class="news-date">${n.date}</span></div>
      <h3>${isFa ? n.titleFa : n.titleEn}</h3>
      <p>${(isFa ? n.exFa : n.exEn).substring(0, 110)}…</p>
    </div>
  </a>`).join("");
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
  if ($("#newsGrid")) { window._newsCat = "all"; renderNews(); }
  if ($("#latestNews")) renderLatestNews();
});
