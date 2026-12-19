import nodemailer from "nodemailer";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendTransactionalEmail(payload: EmailPayload): Promise<{
  sent: boolean;
  mode: "smtp" | "console";
}> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    // Development / unconfigured SMTP fallback without pretending external delivery
    console.info("[MAILER:DEV_LOG]", {
      to: payload.to,
      subject: payload.subject,
      preview: payload.text ?? payload.html.replace(/<[^>]+>/g, " ").slice(0, 160),
    });
    return { sent: true, mode: "console" };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? "587"),
    secure: Number(process.env.SMTP_PORT ?? "587") === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? "shopify <no-reply@shopify.com.np>",
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
    text: payload.text,
  });

  return { sent: true, mode: "smtp" };
}
