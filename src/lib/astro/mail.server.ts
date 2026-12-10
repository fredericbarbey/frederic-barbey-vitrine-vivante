/**
 * E-mails de La Roulotte, envoyés par une boîte OVH (SMTP).
 * Variables : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, ROULOTTE_ALERT_TO (destinataire des alertes).
 */

type Envoi = { to: string; subject: string; html: string };

export function adresseProprietaire(): string {
  return process.env["ROULOTTE_ALERT_TO"] ?? "fred.barbey.fb@gmail.com";
}

export async function envoyerMailRoulotte(envoi: Envoi): Promise<{ ok: boolean; error?: string }> {
  const host = process.env["SMTP_HOST"];
  const port = Number(process.env["SMTP_PORT"] ?? "465");
  const user = process.env["SMTP_USER"];
  const password = process.env["SMTP_PASSWORD"];
  if (!host || !user || !password) return { ok: false, error: "SMTP non configuré" };
  if (/[\r\n]/.test(envoi.to + envoi.subject)) return { ok: false, error: "Adresse ou objet invalide" };
  try {
    const { WorkerMailer, LogLevel } = await import("@workermailer/smtp");
    const mailer = await WorkerMailer.connect({
      host,
      port,
      secure: port === 465,
      startTls: port !== 465,
      authType: ["plain", "login"], credentials: { username: user, password },
      logLevel: LogLevel.NONE,
      socketTimeoutMs: 20000,
      responseTimeoutMs: 20000,
    });
    try {
      await mailer.send({ from: { name: "La Roulotte, Frédéric Barbey", email: user }, to: envoi.to, subject: envoi.subject, html: envoi.html });
    } finally {
      await mailer.close();
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

const echapper = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Mise en page de l'e-mail de livraison : fond clair, texte noir, une colonne. */
export function mailLivraisonHtml(m: {
  eyebrow: string;
  title: string;
  preheader: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footerHtml: string;
}): string {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#ffffff;color:#000000;font-family:Arial,sans-serif;">
<span style="display:none;max-height:0;overflow:hidden;">${echapper(m.preheader)}</span>
<div style="max-width:600px;margin:0 auto;padding:32px 24px;font-size:16px;line-height:1.6;">
<p style="margin:0 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8A6A1F;">${echapper(m.eyebrow)}</p>
<h1 style="margin:0 0 24px;font-size:24px;line-height:1.3;">${echapper(m.title)}</h1>
${m.bodyHtml}
<p style="margin:24px 0;"><a href="${m.ctaUrl}" style="display:inline-block;background:#8A6A1F;color:#ffffff;font-weight:bold;padding:14px 22px;border-radius:6px;text-decoration:none;">${echapper(m.ctaLabel)}</a></p>
<p style="margin:32px 0 0;font-size:13px;color:#555555;">${m.footerHtml}</p>
</div></body></html>`;
}
