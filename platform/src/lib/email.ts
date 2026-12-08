import nodemailer from "nodemailer";
import { Resend } from "resend";

interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailPayload): Promise<void> {
  const from = process.env.EMAIL_FROM || "noreply@apexforgedigital.com";

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({ from, to, subject, html });
    return;
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({
      from,
      to: Array.isArray(to) ? to.join(",") : to,
      subject,
      html,
    });
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[DEV EMAIL]", { to, subject });
  }
}
