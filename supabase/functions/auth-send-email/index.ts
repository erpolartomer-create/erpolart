import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';

// Only allow redirects to erpolart.com — prevents phishing via direct function calls
const ALLOWED_REDIRECT_ORIGIN = 'https://erpolart.com';

// GÜVENLİK: Bu fonksiyon Supabase Auth "Send Email" hook'udur. verify_jwt=false olduğu için
// imza doğrulaması ŞART — aksi halde herkes hello@erpolart.com adına mail gönderebilir.
// Secret: Dashboard → Authentication → Hooks → Send Email → "Secret" (v1,whsec_...)
//   supabase secrets set SEND_EMAIL_HOOK_SECRET='v1,whsec_...'
const HOOK_SECRET = (Deno.env.get('SEND_EMAIL_HOOK_SECRET') || '').replace(/^v1,whsec_/, '');

serve(async (req) => {
  try {
    if (!HOOK_SECRET) {
      console.error('SEND_EMAIL_HOOK_SECRET tanımlı değil — istek reddedildi');
      return new Response(JSON.stringify({ error: 'Hook secret not configured' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
    const payload = await req.text();
    const headers = Object.fromEntries(req.headers);
    let verified: { user: any; email_data: any };
    try {
      verified = new Webhook(HOOK_SECRET).verify(payload, headers) as { user: any; email_data: any };
    } catch (e) {
      console.error('Webhook signature invalid:', (e as Error).message);
      return new Response(JSON.stringify({ error: 'Invalid signature' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    }
    const { user, email_data } = verified;
    if (!user?.email || !email_data?.token_hash) {
      return new Response(JSON.stringify({ error: 'Bad payload' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    const { token_hash, email_action_type } = email_data;
    let redirect_to: string = email_data.redirect_to || ALLOWED_REDIRECT_ORIGIN;

    // Müşterinin dili: redirect_to'daki ?lang=xx → yoksa user_metadata.lang → tr.
    let langFromUrl: string | null = null;

    // Guard: strip any redirect_to that doesn't point to our domain
    try {
      const redirectUrl = new URL(redirect_to);
      if (redirectUrl.origin !== ALLOWED_REDIRECT_ORIGIN) {
        redirect_to = ALLOWED_REDIRECT_ORIGIN;
      } else {
        langFromUrl = redirectUrl.searchParams.get('lang');
      }
    } catch {
      redirect_to = ALLOWED_REDIRECT_ORIGIN;
    }

    const lang = normalizeLang(langFromUrl || user?.user_metadata?.lang || 'tr');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const resendKey = Deno.env.get('RESEND_API_KEY')!;

    const confirmationUrl = `${supabaseUrl}/auth/v1/verify?token=${token_hash}&type=${email_action_type}&redirect_to=${encodeURIComponent(redirect_to)}`;

    let subject = '';
    let html = '';

    if (email_action_type === 'recovery') {
      subject = SUBJECTS[lang].recovery;
      html = buildPasswordResetEmail(confirmationUrl, lang);
    } else if (email_action_type === 'email_change') {
      subject = SUBJECTS[lang].emailChange;
      html = buildConfirmEmail(confirmationUrl, lang);
    } else {
      // signup ve diğer doğrulamalar
      subject = SUBJECTS[lang].signup;
      html = buildConfirmEmail(confirmationUrl, lang);
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: 'ErpolArt <hello@erpolart.com>',
        to: [user.email],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error('Resend error:', res.status, err);
      return new Response(JSON.stringify({ error: 'Mail gönderilemedi' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: unknown) {
    console.error('auth-send-email error:', err);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});

// ── E-posta kabuğu: sitenin "deniz" görünümü (backend/src/templates/emailShell.js ile aynı) ──
// Deno edge function'ı backend şablonunu import edemediği için stil burada
// kendi kendine yeten biçimde kuruldu (tablo + inline stil, düz renkler, e-posta uyumlu).
const C = {
  page: '#0b1220', panel: '#111c31', border: '#26324a', line: '#2b3852',
  text: '#ffffff', body: '#d6dbe6', muted: '#9aa6ba', peach: '#ffd9b8',
};
const FONT = "Archivo, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const SITE = 'https://erpolart.com';

type Lang = 'tr' | 'en' | 'de';

function normalizeLang(raw: unknown): Lang {
  const l = String(raw || 'tr').toLowerCase().slice(0, 2);
  return l === 'en' || l === 'de' ? l : 'tr';
}

// ── Konu satırları ──
const SUBJECTS: Record<Lang, { signup: string; recovery: string; emailChange: string }> = {
  tr: {
    signup: 'E-posta adresinizi doğrulayın — ErpolArt',
    recovery: 'Şifrenizi yenileyin — ErpolArt',
    emailChange: 'E-posta değişikliğini onaylayın — ErpolArt',
  },
  en: {
    signup: 'Confirm your email address — ErpolArt',
    recovery: 'Reset your password — ErpolArt',
    emailChange: 'Confirm your email change — ErpolArt',
  },
  de: {
    signup: 'Bestätigen Sie Ihre E-Mail-Adresse — ErpolArt',
    recovery: 'Setzen Sie Ihr Passwort zurück — ErpolArt',
    emailChange: 'Bestätigen Sie die E-Mail-Änderung — ErpolArt',
  },
};

// ── Mail metinleri (TR / EN / DE) ──
// Başlıktaki "E-posta" / "E-Mail" satır sonunda tireden bölünmesin diye bölünmez yazılır.
const STRINGS: Record<Lang, {
  fallback: string;
  confirm: { eyebrow: string; title: string; subtitle: string; preheader: string; body: string; cta: string; note: string };
  recovery: { eyebrow: string; title: string; subtitle: string; preheader: string; body: string; cta: string; note: string };
}> = {
  tr: {
    fallback: 'Düğme çalışmıyorsa bu bağlantıyı tarayıcınıza yapıştırın:',
    confirm: {
      eyebrow: 'Hoş geldiniz', title: '<span style="white-space:nowrap;">E-posta</span> adresinizi doğrulayın.',
      subtitle: 'Hesabınızı kullanmaya başlamak için tek adım kaldı.',
      preheader: 'ErpolArt hesabınızı doğrulamak için e-posta adresinizi onaylayın.',
      body: 'Merhaba,<br><br>ErpolArt\'a hoş geldiniz. Aşağıdaki düğmeyle e-posta adresinizi doğrulayın.',
      cta: 'E-postayı doğrulayın',
      note: 'Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz; hiçbir işlem yapılmaz.',
    },
    recovery: {
      eyebrow: 'Güvenlik', title: 'Şifrenizi yenileyin.',
      subtitle: 'Hesabınız için yeni bir şifre belirleyin.',
      preheader: 'Şifrenizi yenilemek için güvenli bağlantınız hazır.',
      body: 'Merhaba,<br><br>Hesabınız için bir şifre yenileme isteği aldık. Yeni şifrenizi belirlemek için aşağıdaki düğmeye basın.',
      cta: 'Yeni şifre belirleyin',
      note: 'Bu isteği siz yapmadıysanız şifreniz değişmez; hesabınız güvende. Bağlantı kısa süre sonra geçersiz olur.',
    },
  },
  en: {
    fallback: 'If the button does not work, paste this link into your browser:',
    confirm: {
      eyebrow: 'Welcome', title: 'Confirm your email address.',
      subtitle: 'One step left before you can start using your account.',
      preheader: 'Confirm your email address to verify your ErpolArt account.',
      body: 'Hello,<br><br>Welcome to ErpolArt. Confirm your email address with the button below.',
      cta: 'Confirm your email',
      note: 'If you did not request this, you can ignore this email; nothing will happen.',
    },
    recovery: {
      eyebrow: 'Security', title: 'Reset your password.',
      subtitle: 'Set a new password for your account.',
      preheader: 'Your secure link to reset your password is ready.',
      body: 'Hello,<br><br>We received a request to reset the password for your account. Press the button below to set your new password.',
      cta: 'Set a new password',
      note: 'If you did not request this, your password will not change; your account is safe. The link expires shortly.',
    },
  },
  de: {
    fallback: 'Wenn die Schaltfläche nicht funktioniert, fügen Sie diesen Link in Ihren Browser ein:',
    confirm: {
      eyebrow: 'Willkommen', title: 'Bestätigen Sie Ihre <span style="white-space:nowrap;">E-Mail</span>-Adresse.',
      subtitle: 'Nur noch ein Schritt, dann können Sie Ihr Konto nutzen.',
      preheader: 'Bestätigen Sie Ihre E-Mail-Adresse, um Ihr ErpolArt-Konto zu verifizieren.',
      body: 'Guten Tag,<br><br>willkommen bei ErpolArt. Bestätigen Sie Ihre E-Mail-Adresse über die Schaltfläche unten.',
      cta: 'E-Mail bestätigen',
      note: 'Falls Sie dies nicht angefordert haben, können Sie diese E-Mail ignorieren; es passiert nichts.',
    },
    recovery: {
      eyebrow: 'Sicherheit', title: 'Setzen Sie Ihr Passwort zurück.',
      subtitle: 'Legen Sie ein neues Passwort für Ihr Konto fest.',
      preheader: 'Ihr sicherer Link zum Zurücksetzen des Passworts ist bereit.',
      body: 'Guten Tag,<br><br>wir haben eine Anfrage zum Zurücksetzen Ihres Passworts erhalten. Über die Schaltfläche unten legen Sie Ihr neues Passwort fest.',
      cta: 'Neues Passwort festlegen',
      note: 'Falls Sie dies nicht angefordert haben, bleibt Ihr Passwort unverändert; Ihr Konto ist sicher. Der Link läuft bald ab.',
    },
  },
};

interface BrandEmailOpts {
  lang: Lang;
  eyebrow: string;
  title: string;
  subtitle: string;
  preheader: string;
  bodyHtml: string;
  ctaText: string;
  ctaUrl: string;
  noteHtml?: string;
}

function renderBrandEmail(o: BrandEmailOpts): string {
  // Logo ve alt bilgideki bağlantı müşterinin dilindeki ana sayfaya gider
  const home = `${SITE}${o.lang === 'tr' ? '' : `/${o.lang}`}`;
  return `<!DOCTYPE html>
<html lang="${o.lang}" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>ErpolArt</title>
  <!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>body, table, td, p, h1, h2, a, span { font-family: Arial, Helvetica, sans-serif !important; }</style><![endif]-->
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
    u + .ea-body a, #MessageViewBody a { color: inherit; text-decoration: none; }
    @media only screen and (max-width: 480px) {
      .ea-wrap { padding: 20px 12px 28px !important; }
      .ea-panel { padding: 24px 20px 26px !important; }
    }
  </style>
</head>
<body class="ea-body" bgcolor="${C.page}" style="margin:0;padding:0;background-color:${C.page};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;mso-hide:all;">${o.preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="width:100%;background-color:${C.page};">
    <tr><td align="center" class="ea-wrap" style="padding:36px 16px 44px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">

        <tr><td align="left" style="padding:0 2px 22px;">
          <a href="${home}" target="_blank" style="text-decoration:none;"><img src="${SITE}/logo-beyaz.png" alt="ErpolArt" width="97" height="28" style="display:block;height:28px;width:auto;border:0;outline:none;text-decoration:none;font-family:${FONT};font-size:18px;line-height:28px;font-weight:700;color:${C.text};"></a>
        </td></tr>

        <tr><td class="ea-panel" bgcolor="${C.panel}" style="background-color:${C.panel};border:1px solid ${C.border};border-radius:14px;padding:36px 6% 38px;mso-padding-alt:36px 36px 38px 36px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
            <tr><td align="left">
              <p style="margin:0 0 10px;font-family:${FONT};font-size:15px;line-height:1.4;font-weight:600;color:${C.peach};">${o.eyebrow}</p>
              <h1 style="margin:0;font-family:${FONT};font-size:28px;line-height:1.18;font-weight:700;letter-spacing:-0.5px;color:${C.text};word-break:break-word;overflow-wrap:anywhere;">${o.title}</h1>
              <p style="margin:12px 0 0;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.body};">${o.subtitle}</p>
            </td></tr>

            <tr><td align="left" style="padding:26px 0 0;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.body};">${o.bodyHtml}</td></tr>

            <tr><td align="left" style="padding:28px 0 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr><td align="center" bgcolor="${C.text}" style="background-color:${C.text};border-radius:10px;mso-padding-alt:16px 28px;">
                  <a href="${o.ctaUrl}" target="_blank" style="display:inline-block;padding:16px 28px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:700;color:${C.page};text-decoration:none;border-radius:10px;">${o.ctaText}</a>
                </td></tr>
              </table>
            </td></tr>

            <tr><td align="left" style="padding:28px 0 0;font-family:${FONT};font-size:14px;line-height:1.55;color:${C.muted};">
              <p style="margin:0 0 6px;">${STRINGS[o.lang].fallback}</p>
              <p style="margin:0;word-break:break-all;"><a href="${o.ctaUrl}" target="_blank" style="color:${C.text};text-decoration:underline;">${o.ctaUrl}</a></p>
            </td></tr>

            ${o.noteHtml ? `
            <tr><td align="left" style="padding:24px 0 0;">
              <p style="margin:0;padding:18px 0 0;border-top:1px solid ${C.line};font-family:${FONT};font-size:14px;line-height:1.55;color:${C.muted};">${o.noteHtml}</p>
            </td></tr>` : ''}
          </table>
        </td></tr>

        <tr><td align="left" style="padding:22px 2px 0;font-family:${FONT};font-size:14px;line-height:1.6;color:${C.muted};">
          <p style="margin:0;"><a href="mailto:hello@erpolart.com" style="color:${C.muted};text-decoration:none;">hello@erpolart.com</a> &nbsp;&middot;&nbsp; <a href="tel:+905309440701" style="color:${C.muted};text-decoration:none;white-space:nowrap;">+90 530 944 07 01</a></p>
          <p style="margin:4px 0 0;">&copy; ErpolArt &nbsp;&middot;&nbsp; <a href="${home}" target="_blank" style="color:${C.muted};text-decoration:none;">erpolart.com</a></p>
        </td></tr>

      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
}

function buildConfirmEmail(url: string, lang: Lang): string {
  const t = STRINGS[lang].confirm;
  return renderBrandEmail({
    lang,
    eyebrow: t.eyebrow,
    title: t.title,
    subtitle: t.subtitle,
    preheader: t.preheader,
    bodyHtml: t.body,
    ctaText: t.cta,
    ctaUrl: url,
    noteHtml: t.note,
  });
}

function buildPasswordResetEmail(url: string, lang: Lang): string {
  const t = STRINGS[lang].recovery;
  return renderBrandEmail({
    lang,
    eyebrow: t.eyebrow,
    title: t.title,
    subtitle: t.subtitle,
    preheader: t.preheader,
    bodyHtml: t.body,
    ctaText: t.cta,
    ctaUrl: url,
    noteHtml: t.note,
  });
}
