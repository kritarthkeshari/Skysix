import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;
let resolved = false;

/** Builds the SMTP transport once from env, or null when SMTP isn't configured. */
function getTransporter(): Transporter | null {
  if (resolved) return transporter;
  resolved = true;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  const port = Number(process.env.SMTP_PORT) || 587;
  transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  return transporter;
}

/**
 * Sends a transactional email. When SMTP isn't configured it logs to the console instead of
 * throwing — mirroring the forgot-password dev fallback — so no feature breaks for lack of a mail
 * provider. Send failures are swallowed (logged): email is a side effect and must never fail the
 * request that triggered it.
 */
export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  if (!to) return;
  const t = getTransporter();
  const from = process.env.SMTP_FROM || "Skyxis <no-reply@skyxis.com>";
  if (!t) {
    console.log(`[email:dev] (SMTP not configured) To: ${to} | ${subject}\n${text}`);
    return;
  }
  try {
    await t.sendMail({ from, to, subject, text });
  } catch (err) {
    console.error(`Email send failed (to ${to}):`, err);
  }
}
