
/* ---------- KB article v5: progress bar + rating + en/fa date ---------- */
function initArticleUX() {
  // نوار پیشرفت خواندن
  const fill = document.getElementById("rpFill");
  if (fill) {
    const upd = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      fill.style.width = (p * 100).toFixed(1) + "%";
    };
    window.addEventListener("scroll", upd, { passive: true }); upd();
  }
  // تاریخ مقاله: فارسی/انگلیسی روی سوییچ زبان
  const syncDates = () => {
    const fa = document.documentElement.getAttribute("lang") === "fa";
    document.querySelectorAll(".kh-date[data-date]").forEach(el => {
      const iso = el.dataset.date;
      try {
        el.innerHTML = fa ? el.dataset.fa || el.innerHTML : new Date(iso + "T08:00:00+03:30").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + " · <b>08:00</b>";
      } catch (e) {}
    });
  };
  document.querySelectorAll(".kh-date[data-date]").forEach(el => { el.dataset.fa = el.innerHTML; });
  syncDates();
  window.addEventListener("langchange", syncDates);

  // امتیازدهی
  const box = document.getElementById("rateBox");
  if (box) {
    const artId = box.dataset.art;
    const stars = Array.from(box.querySelectorAll(".rstar"));
    const KEY = "nsr_rating_" + artId;
    const saved = store.get(KEY, 0);
    const paint = v => { stars.forEach(s => { s.classList.toggle("on", +s.dataset.v <= v); s.classList.toggle("voted", +s.dataset.v <= v); }); };
    if (saved) paint(saved);
    stars.forEach(s => {
      s.addEventListener("mouseenter", () => paint(+s.dataset.v));
      s.addEventListener("click", () => {
        const v = +s.dataset.v;
        store.set(KEY, v);
        paint(v);
        // میانگین نمایشی را به‌روز کن
        const avgEl = document.getElementById("rateAvg");
        const cntEl = document.getElementById("rateCount");
        if (avgEl && cntEl) {
          const cur = parseFloat(String(avgEl.textContent).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)) ) || 4.5;
          const cnt = parseInt(String(cntEl.textContent).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))) || 20;
          const newCnt = cnt + 1;
          const newAvg = (cur * cnt + v) / newCnt;
          const faDig = t => String(Math.round(t * 10) / 10).replace(/[0-9]/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
          avgEl.textContent = faDig(newAvg);
          cntEl.textContent = faDig(newCnt);
        }
        const hint = document.getElementById("rateHint");
        if (hint) { hint.textContent = (I18N[curLang()].kbRateThanks || "امتیاز شما ثبت شد؛ سپاس!"); }
        setTimeout(() => { if (hint) hint.textContent = I18N[curLang()].kbRateHint || hint.textContent; }, 4000);
      });
    });
    box.addEventListener("mouseleave", () => paint(store.get(KEY, 0)));
  }
}


/* ---------- header v5: dropdown + burger + theme-icon + fa/en digits ---------- */
function initHeaderUX() {
  // dropdown های دسکتاپ
  document.querySelectorAll('[data-dd-btn]').forEach(btn => {
    const dd = btn.closest('[data-dd]');
    btn.addEventListener('click', e => { e.stopPropagation(); document.querySelectorAll('[data-dd].open').forEach(o => { if (o !== dd) o.classList.remove('open'); }); dd.classList.toggle('open'); });
    dd.querySelectorAll('.dd-menu a').forEach(a => a.addEventListener('click', () => dd.classList.remove('open')));
  });
  document.addEventListener('click', () => document.querySelectorAll('[data-dd].open').forEach(o => o.classList.remove('open')));
  // همبرگری موبایل
  const burger = document.getElementById('burgerBtn');
  const mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', e => { e.stopPropagation(); const open = mnav.classList.toggle('open'); burger.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); });
    mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { mnav.classList.remove('open'); burger.classList.remove('open'); }));
    document.addEventListener('click', e => { if (!mnav.contains(e.target) && !burger.contains(e.target)) { mnav.classList.remove('open'); burger.classList.remove('open'); } });
  }
  // اعداد شماره موبایل: فارسی در صفحه فارسی، انگلیسی در انگلیسی
  const syncSocNums = () => {
    const fa = document.documentElement.getAttribute('lang') === 'fa';
    document.querySelectorAll('.soc-num[data-fa][data-en]').forEach(el => { el.textContent = fa ? el.dataset.fa : el.dataset.en; });
  };
  syncSocNums();
  const _oldToggle = window.toggleLang;
  window.addEventListener('langchange', syncSocNums);
  return syncSocNums;
}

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
  const tb = document.getElementById("themeBtn");
  if (tb) {
    tb.classList.toggle("auto", mode === "system");
    tb.title = theme === "dark" ? "حالت تاریک — کلیک: حالت روشن" : "حالت روشن — کلیک: حالت تاریک";
    tb.setAttribute("aria-label", theme === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تاریک");
  }
  return theme;
}
function cycleTheme() {
  // direct toggle: dark <-> light (no intermediate "auto" state)
  const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const next = cur === "dark" ? "light" : "dark";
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
  if (document.getElementById("qzMembers")) renderQazvinMembers();
  if (document.getElementById("newsGrid")) renderNews();
  if (document.getElementById("latestNews")) renderLatestNews();
  if (document.getElementById("result") && document.getElementById("result").classList.contains("show")) matchDemo(true);
}
function toggleLang() {
  const next = curLang() === "fa" ? "en" : "fa";
  store.set(LANG_KEY, next);
  applyLang();
  window.dispatchEvent(new Event("langchange"));
  return next;
}

/* ---------- consultants (real data, v2 licence-array structure) ---------- */
const FIELD_KEYS = ["fSoft", "fInfra", "fHard", "fNet", "fMgmt", "fAI", "fCCTV"];
const FIELD_I18N = { fSoft: "fSoft2", fInfra: "fInfra2", fHard: "fHard2", fNet: "fNet", fMgmt: "fMgmt2", fAI: "fAI", fCCTV: "fCCTV" };
function fieldName(k) { const L = I18N[curLang()]; return L[FIELD_I18N[k]] || k; }
function allMembers() {
  const mine = myMembers().map(m => ({ n: m.n, g: m.g, lic: m.lic || [], s: m.s, p: m.p, mine: true }));
  return MEMBERS.concat(mine);
}
function memberCard(m) {
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const prov = L[m.p] || m.p;
  const ini = m.n.trim().split(/\s+/).slice(0, 2).map(x => x[0]).join(isFa ? "‌" : " ");
  const skills = m.s ? m.s.split("|").filter(Boolean) : [];
  const lics = (m.lic || []).filter(l => l && l.f);
  const dual = lics.length > 1;
  const licHtml = lics.map(l => {
    const yr = l.y ? (isFa ? " (" + L.yrLabel + " " + String(l.y).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) + ")" : " (issued " + l.y + ")") : "";
    return fieldName(l.f) + yr;
  }).join(isFa ? "، " : ", ");
  const mRef = m.code ? "profile/m-" + m.code + ".html" : "profile/m-" + m.n.replace(/\u200c/g, "-").replace(/[^\u0600-\u06FF0-9\s-]/g, "").trim().replace(/\s+/g, "-") + ".html";
  return `<a class="m-card" href="${mRef}">
    <div class="av">${ini}</div>
    <div style="flex:1">
      <div class="nm">${m.n} — ${m.t || L.gTxt(m.g)} ${m.mine ? '<span class="member-badge-user">' + L.amYour + '</span>' : ""} ${dual ? '<span class="member-badge-dual">' + L.dualLicBadge + '</span>' : ""}</div>
      <div class="meta">${L.licLabel}: ${licHtml} • ${prov}</div>
      ${skills.length ? `<div class="meta" style="margin-top:4px">${L.skills}${skills.join(isFa ? "، " : ", ")}</div>` : ""}
    </div>
    <span class="m-go" aria-hidden="true">←</span>
  </a>`;
}

/* ---------- match demo (home) ---------- */
function matchDemo(instant) {
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const f = $("#dmField") ? $("#dmField").value : "fInfra";
  const g = $("#dmGrade") ? parseInt($("#dmGrade").value, 10) : 2;
  const r = $("#result"), b = $("#matchBtn");
  if (!r || !b) return;
  const list = allMembers()
    .filter(m => m.g <= g && (f === "all" || (m.lic || []).some(l => l.f === f)))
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

/* ---------- اعضای حقیقی قزوین (از پرتال رسمی نصر قزوین) ---------- */
function renderQazvinMembers() {
  const host = $("#qzMembers");
  if (!host || typeof QAZVIN_MEMBERS === "undefined") return;
  const isFa = curLang() === "fa";
  const F = { fSoft: isFa ? "نرم‌افزار" : "Software", fInfra: isFa ? "زیرساخت و شبکه" : "Infrastructure", fHard: isFa ? "سخت‌افزار و مشاوره زیرساخت" : "Hardware", fNet: isFa ? "شبکه و اینترنت" : "Network", fMgmt: isFa ? "مشاوره مدیریت و تحول دیجیتال" : "Management", fAI: isFa ? "هوش مصنوعی و تحلیل داده" : "AI & Data", fCCTV: isFa ? "پایش و نظارت تصویری" : "CCTV" };
  const fa = n => isFa ? String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n);
  const st = r => r.status === "active" ? '<span class="qz-st ok">' + (isFa ? "فعال" : "Active") + '</span>'
    : r.status === "expired" ? '<span class="qz-st bad">' + (isFa ? "منقضی" : "Expired") + '</span>'
    : '<span class="qz-st na">' + (isFa ? "نامشخص" : "Unknown") + '</span>';
  const rows = QAZVIN_MEMBERS.map(r => {
    const fields = r.lic && r.lic.length ? r.lic.map(k => F[k] || k).join(isFa ? "، " : ", ") : (isFa ? "—" : "—");
    return `<tr><td>${fa(r.code)}</td><td>${r.name || (isFa ? "—" : "—")}</td><td>${r.type || (isFa ? "—" : "—")}</td><td>${fields}</td><td>${r.expiry || (isFa ? "—" : "—")}</td><td>${st(r)}</td></tr>`;
  }).join("");
  host.innerHTML = `<div style="overflow-x:auto"><table class="qz-table">
    <thead><tr><th>${isFa ? "کد عضویت" : "Code"}</th><th>${isFa ? "نام" : "Name"}</th><th>${isFa ? "نوع" : "Type"}</th><th>${isFa ? "رشته تخصصی" : "Fields"}</th><th>${isFa ? "انقضای عضویت" : "Expiry"}</th><th>${isFa ? "وضعیت" : "Status"}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

/* ---------- directory (real members, v2) ---------- */
const DIR_FIELDS = ["fSoft", "fInfra", "fHard", "fNet", "fMgmt", "fAI", "fCCTV"];
function renderDirectory() {
  const host = $("#directory");
  if (!host) return;
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const q = ($("#dirQ") ? $("#dirQ").value : "").trim();
  const f = $("#dirField") ? $("#dirField").value : "all";
  const g = $("#dirGrade") ? $("#dirGrade").value : "all";
  const p = $("#dirProv") ? $("#dirProv").value : "all";
  const list = allMembers().filter(m => {
    if (g !== "all" && String(m.g) !== g) return false;
    if (p !== "all" && m.p !== p) return false;
    if (f !== "all") {
      const lics = (m.lic || []).map(l => l.f);
      if (!lics.includes(f)) return false;
    }
    if (q) {
      const hay = (m.n + " " + (m.s || "").replace(/\|/g, " ") + " " + (L[m.p] || "") + " " + (m.lic || []).map(l => fieldName(l.f)).join(" "));
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const cnt = $("#dirCount");
  if (cnt) cnt.textContent = L.found(list.length);
  host.innerHTML = list.length ? list.map(memberCard).join("")
    : `<p style="padding:20px;color:var(--muted);font-size:.9rem">${L.dirNoRes}</p>`;
  // آمار زنده دایرکتوری
  const st = $("#dirStatsLine");
  if (st) {
    const all = allMembers();
    const provs = new Set(all.map(m => m.p));
    const fields = new Set();
    all.forEach(m => (m.lic || []).forEach(l => fields.add(l.f)));
    const dual = all.filter(m => (m.lic || []).length > 1).length;
    st.textContent = L.dirStatsT(isFa ? String(all.length).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(all.length), String(fields.size), String(provs.size)) + (dual ? (isFa ? " • " + String(dual).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]) + " مشاور با دو مجوز" : " • " + dual + " dual-licensed") : "");
  }
}


/* ---------- contact form ---------- */
const CT = {
  send() {
    const L = I18N[curLang()];
    const name = ($("#ctName") ? $("#ctName").value : "").trim();
    const email = ($("#ctEmail") ? $("#ctEmail").value : "").trim();
    const msg = ($("#ctMsg") ? $("#ctMsg").value : "").trim();
    if (!name) { CT.err(L.ctErrName); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { CT.err(L.ctErrEmail); return; }
    if (!msg) { CT.err(L.ctErrMsg); return; }
    const btn = $("#ctSendBtn");
    btn.textContent = L.ctSending; btn.disabled = true;
    setTimeout(() => {
      // ذخیره محلی + باز کردن mailto برای ارسال واقعی
      try {
        const k = "nsr_contact_msgs";
        const arr = JSON.parse(localStorage.getItem(k) || "[]");
        arr.push({ n: name, e: email, s: ($("#ctSubject") || { value: "" }).value, m: msg, t: new Date().toISOString() });
        localStorage.setItem(k, JSON.stringify(arr));
      } catch (e) {}
      const subj = encodeURIComponent("[پلتفرم مشاوران نصر] " + (($("#ctSubject") || { value: "" }).value || "سوال"));
      const body = encodeURIComponent(name + " <" + email + ">\n\n" + msg);
      window.location.href = "mailto:amirmotefaker@gmail.com?subject=" + subj + "&body=" + body;
      btn.textContent = L.ctSend; btn.disabled = false;
      const box = $("#ctMsgBox");
      if (box) { box.style.display = "block"; box.className = "form-msg ok"; box.textContent = L.ctOk; setTimeout(() => { box.style.display = "none"; }, 6000); }
      ["ctName", "ctEmail", "ctSubject", "ctMsg"].forEach(id => { const el = $("#" + id); if (el) el.value = ""; });
    }, 700);
  },
  err(t) {
    const box = $("#ctMsgBox");
    if (box) { box.style.display = "block"; box.className = "form-msg err"; box.textContent = t; }
  }
};

/* ---------- add member (v2: dual licence + issue year) ---------- */
function amLicBlock(idx) {
  // ساخت بلوک مجوز idx (۱ یا ۲) — برای فرم افزودن عضو
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const opts = FIELD_KEYS.map(k => `<option value="${k}">${fieldName(k)}</option>`).join("");
  return `<div class="lic-row" id="amLic${idx}" style="display:grid;grid-template-columns:1.6fr 1fr;gap:10px;padding:12px;border:1px dashed var(--line);border-radius:12px;margin-top:8px">
    <div class="field" style="margin:0">
      <label for="amLicField${idx}">${idx === 1 ? L.lic1 : L.lic2} — ${isFa ? "رشته تخصصی" : "Specialty field"}</label>
      <select id="amLicField${idx}">${opts}</select>
    </div>
    <div class="field" style="margin:0">
      <label for="amLicYear${idx}">${L.licYear}</label>
      <input id="amLicYear${idx}" class="input" inputmode="numeric" placeholder="${L.licYearPh}">
    </div>
  </div>`;
}
const AM = {
  toggleDual() {
    const L = I18N[curLang()];
    const yes = $("#amDualYes");
    const has = yes && yes.checked;
    let block2 = $("#amLic2");
    if (has) {
      if (!block2) {
        const wrap = $("#amLicWrap");
        if (wrap) wrap.insertAdjacentHTML("beforeend", amLicBlock(2));
      } else { block2.style.display = "grid"; }
    } else if (block2) { block2.remove(); }
  },
  add() {
    const L = I18N[curLang()];
    const isFa = curLang() === "fa";
    const name = ($("#amName") ? $("#amName").value : "").trim();
    if (!name) { AM.err(L.amErrName); return; }
    const dup = allMembers().some(m => m.n === name);
    if (dup) { AM.err(L.amErrDup); return; }
    // مجوزها
    const f1 = $("#amLicField1") ? $("#amLicField1").value : null;
    const y1v = $("#amLicYear1") ? $("#amLicYear1").value.trim() : "";
    if (!f1) { AM.err(L.amErrLic); return; }
    const lic = [{ f: f1, y: y1v ? (parseInt(y1v.replace(/[^0-9]/g, ""), 10) || null) : null }];
    const has2 = $("#amDualYes") && $("#amDualYes").checked;
    if (has2) {
      const f2 = $("#amLicField2") ? $("#amLicField2").value : null;
      const y2v = $("#amLicYear2") ? $("#amLicYear2").value.trim() : "";
      if (f2) lic.push({ f: f2, y: y2v ? (parseInt(y2v.replace(/[^0-9]/g, ""), 10) || null) : null });
    }
    const g = parseInt($("#amGrade") ? $("#amGrade").value : "3", 10) || 3;
    const p = $("#amProv") ? $("#amProv").value : "pTeh";
    const skills = ($("#amSkills") ? $("#amSkills").value : "").split(/[،,]/).map(s => s.trim()).filter(Boolean).join("|");
    const btn = $("#amAddBtn");
    btn.textContent = L.amAdding; btn.disabled = true;
    setTimeout(() => {
      addMyMember({ n: name, g: g, lic: lic, s: skills, p: p });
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
function newsCatKey(c) { return { news: "newsCatNews", events: "newsCatEvents", tinet: "newsCatTinet", training: "newsCatTraining", org: "newsCatOrg", "اخبار سازمان": "newsCatOrg", "اطلاعیه های سازمان": "newsCatNotice", "اخبار رسانه ها": "newsCatMedia", "اخبار اعضا": "newsCatMembers" }[c] || (c && c.length > 12 ? c : "newsCatNews"); }
function renderNews() {
  const host = $("#newsGrid");
  if (!host) return;
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const cat = window._newsCat || "all";
  const prov = window._newsProv || "all";
  const list = NEWS.filter(n => (cat === "all" || n.cat === cat) && (prov === "all" || n.province === prov));
  host.innerHTML = list.map(n => `
  <a class="news-card fade-up" href="news/${n.slug}.html">
    <div class="nc-top">
      <span class="news-prov prov-${n.province === "تهران" ? "teh" : (n.province === "کشور" ? "nat" : "qz")}">📍 ${n.province}</span>
      <span class="news-cat">${L[newsCatKey(n.cat)]}</span>
      <span class="news-date">${n.date}</span>
    </div>
    <h3>${isFa ? n.titleFa : (n.titleEn || n.titleFa)}</h3>
    <p>${isFa ? n.exFa : (n.exEn || n.exFa)}</p>
    <div class="src">${L.newsSrc} · <span class="news-go">${L.newsReadMore || "مشاهده کامل خبر ←"}</span></div>
  </a>`).join("");
  const cnt = $("#newsCount");
  if (cnt) cnt.textContent = (isFa ? faDig(String(list.length)) + " خبر" : list.length + " stories");
}
function faDig(s) { return String(s).replace(/[0-9]/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]); }
function filterNews(cat) {
  window._newsCat = cat;
  $$(".cat-chip").forEach(c => c.classList.toggle("on", c.dataset.cat === cat));
  renderNews();
}
function filterProv(prov) {
  window._newsProv = prov;
  $$(".prov-chip").forEach(c => c.classList.toggle("on", c.dataset.prov === prov));
  renderNews();
}
function renderLatestNews() {
  const host = $("#latestNews");
  if (!host) return;
  const L = I18N[curLang()];
  const isFa = curLang() === "fa";
  const list = NEWS.slice(0, 3);
  host.innerHTML = list.map(n => `<a class="news-card" style="text-decoration:none;display:flex" href="news/${n.slug}.html">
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
  initHeaderUX();
  initArticleUX();
  if (document.body.dataset.page === "signup") { SU.bindOtp(); SU.showStep(1); }
  if ($("#directory")) renderDirectory();
  if ($("#newsGrid")) { window._newsCat = "all"; renderNews(); }
  if ($("#latestNews")) renderLatestNews();
});
