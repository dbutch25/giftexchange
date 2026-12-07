import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";
import { getContent } from "@/lib/content";
import { fillTemplate } from "@/lib/content-registry";

let client: Resend | undefined;
function resend() {
  const key = env().RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set.");
  client ??= new Resend(key);
  return client;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Simple branded layout: paragraphs from plain text plus one button. */
function layout(body: string, button: { label: string; url: string }) {
  const paragraphs = escapeHtml(body)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;line-height:1.5">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#0E2419;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#FBF6EC">
  <div style="max-width:480px;margin:0 auto;background:#163628;border-radius:20px;padding:32px;border-top:6px solid #C8303F">
    ${paragraphs}
    <a href="${escapeHtml(button.url)}" style="display:inline-block;margin-top:8px;background:#C8303F;color:#FFF7EC;font-weight:600;text-decoration:none;padding:14px 24px;border-radius:14px">${escapeHtml(button.label)}</a>
  </div></body></html>`;
}

async function send(to: string, subject: string, body: string, button: { label: string; url: string }) {
  if (!env().RESEND_API_KEY && process.env.NODE_ENV !== "production") {
    console.info(`\n📧 [dev email] to ${to}\n   ${subject}\n   ${button.label}: ${button.url}\n`);
    return;
  }
  const { error } = await resend().emails.send({
    from: env().EMAIL_FROM,
    to,
    subject,
    html: layout(body, button),
    text: `${body}\n\n${button.label}: ${button.url}`,
  });
  if (error) throw new Error(`Email to ${to} failed: ${error.message}`);
}

/** How long a sign-in link works. Each link works once. */
export const SIGN_IN_LINK_DAYS = 7;

export async function sendSignInEmail(to: string, url: string) {
  const c = await getContent();
  await send(to, c["email.signIn.subject"], `Click the button below to sign in. The link works once and expires in ${SIGN_IN_LINK_DAYS} days.`, {
    label: "Sign in",
    url,
  });
}

export async function sendInviteEmail(opts: {
  to: string;
  name: string;
  exchange: string;
  organizer: string;
  token: string;
}) {
  const c = await getContent();
  const values = { name: opts.name, exchange: opts.exchange, organizer: opts.organizer };
  await send(opts.to, fillTemplate(c["email.invite.subject"], values), fillTemplate(c["email.invite.body"], values), {
    label: "Join the exchange",
    url: `${env().BETTER_AUTH_URL}/join/${opts.token}`,
  });
}

export async function sendDrawnEmail(opts: { to: string; name: string; exchange: string; exchangeId: string; token: string }) {
  const c = await getContent();
  const values = { name: opts.name, exchange: opts.exchange };
  await send(opts.to, fillTemplate(c["email.drawn.subject"], values), fillTemplate(c["email.drawn.body"], values), {
    label: "See who you drew",
    url: `${env().BETTER_AUTH_URL}/join/${opts.token}`,
  });
}
