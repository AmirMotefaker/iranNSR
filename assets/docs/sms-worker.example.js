/**
 * Worker Cloudflare — درگاه پیامک OTP پلتفرم مشاوران نصر
 * ------------------------------------------------------------------
 * میزبانی رایگان روی workers.dev (پلن ۱۰۰هزار درخواست/روز).
 * از این فایل به‌عنوان «فقط خواندنی/نمونه» استفاده کنید؛ متن و منطق، مرجع پیاده‌سازی‌اند.
 * سرویس‌های پشتیبانی‌شده: Kavenegar / SMS.ir / Ghasedak (هر سه دارای پلن رایگان آزمایشی)
 * ------------------------------------------------------------------
 * راه‌اندازی (۵ دقیقه):
 * ۱) در داشبورد Cloudflare: Workers & Pages → Create → Worker → نام: nsr-sms
 * ۲) همین فایل را Paste کنید → Deploy
 * ۳) Settings → Variables:
 *    SMS_PROVIDER = kavenegar | smsir | ghasedak
 *    SMS_API_KEY  = کلید API از پنل سرویس پیامکی شما
 *    SMS_SENDER   = شماره خط پیامکی
 * ۴) در signup.html نسخه عملیاتی، تابع SU.send() را به این شکل تغییر دهید:
 *      const r = await fetch('https://nsr-sms.<account>.workers.dev/send', {
 *        method:'POST', headers:{'Content-Type':'application/json'},
 *        body: JSON.stringify({ phone: val })
 *      });
 *      const j = await r.json();  // { ok:true } | { ok:false, error:'...' }
 *      سپس کد OTP را از SMS بگیرید (Worker تولید و ذخیره می‌کند و /verify را صدا می‌زنید)
 * ------------------------------------------------------------------
 * نکته: این Worker برای نسخه عملیاتی است؛ نسخه نمایشی فعلی سایت، OTP را سمت مرورگر
 * شبیه‌سازی می‌کند و نیازی به Worker ندارد. با پلن رایگان Cloudflare هیچ هزینه‌ای ندارد.
 */

const CORS = {
  'Access-Control-Allow-Origin': '*', // در عملیات: دامنه خودتان فقط
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    const url = new URL(request.url);

    // POST /send — تولید OTP و ارسال پیامک
    if (url.pathname === '/send' && request.method === 'POST') {
      const { phone } = await request.json().catch(() => ({}));
      if (!/^09\d{9}$/.test(String(phone || ''))) {
        return json({ ok: false, error: 'invalid_phone' }, 400);
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      // ذخیره در KV رایگان Cloudflare (TTL ۲ دقیقه): نیازمند اتصال KV namespace است
      if (env.OTP_KV) {
        const prev = JSON.parse((await env.OTP_KV.get('rl:' + phone)) || '{"n":0}');
        if (prev.n >= 5) return json({ ok: false, error: 'rate_limited' }, 429);
        await env.OTP_KV.put('rl:' + phone, JSON.stringify({ n: prev.n + 1 }), { expirationTtl: 3600 });
        await env.OTP_KV.put('otp:' + phone, code, { expirationTtl: 120 });
      }
      const text = `کد تأیید پلتفرم مشاوران نصر: ${code}`;
      try {
        await sendSms(env, phone, text);
        return json({ ok: true });
      } catch (e) {
        return json({ ok: false, error: 'sms_failed', detail: String(e) }, 502);
      }
    }

    // POST /verify — بررسی OTP
    if (url.pathname === '/verify' && request.method === 'POST') {
      const { phone, code } = await request.json().catch(() => ({}));
      if (!env.OTP_KV) return json({ ok: false, error: 'kv_not_bound' }, 500);
      const saved = await env.OTP_KV.get('otp:' + phone);
      if (saved && saved === String(code)) {
        await env.OTP_KV.delete('otp:' + phone);
        return json({ ok: true });
      }
      return json({ ok: false, error: 'wrong_code' }, 400);
    }

    return json({ ok: false, error: 'not_found' }, 404);

    function json(obj, status) {
      return new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
    }
  },
};

/* ارسال با سرویس انتخابی — همه دارای پلن/اعتبار رایگان اولیه */
async function sendSms(env, phone, text) {
  const provider = (env.SMS_PROVIDER || 'kavenegar').toLowerCase();
  if (provider === 'kavenegar') {
    // Kavenegar REST: https://kavenegar.com
    const r = await fetch(`https://api.kavenegar.com/v1/${env.SMS_API_KEY}/sms/send.json?receptor=98${phone.slice(1)}&sender=${env.SMS_SENDER}&message=${encodeURIComponent(text)}`);
    if (!r.ok) throw new Error(`kavenegar ${r.status}`);
    return;
  }
  if (provider === 'smsir') {
    // SMS.ir: https://sms.ir — نیاز به توکن امن
    const r = await fetch('https://api.sms.ir/v1/send/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': env.SMS_API_KEY },
      body: JSON.stringify({ lineNumber: env.SMS_SENDER, messageText: text, mobiles: ['98' + phone.slice(1)] }),
    });
    if (!r.ok) throw new Error(`smsir ${r.status}`);
    return;
  }
  if (provider === 'ghasedak') {
    // Ghasedak: https://ghasedak.ir
    const r = await fetch('https://api.ghasedak.me/v2/send/sms/simple', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', apikey: env.SMS_API_KEY },
      body: `receptor=98${phone.slice(1)}&linenumber=${env.SMS_SENDER}&message=${encodeURIComponent(text)}`,
    });
    if (!r.ok) throw new Error(`ghasedak ${r.status}`);
    return;
  }
  throw new Error('unknown_provider');
}
