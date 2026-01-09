import nodemailer from 'nodemailer'

export async function sendMail(to, subject, text) {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 0)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.MAIL_FROM || 'no-reply@wasfaty.local'

  if (!host || !port || !user || !pass) {
    return
  }

  const transporter = nodemailer.createTransport({ host, port, auth: { user, pass } })
  await transporter.sendMail({ from, to, subject, text })
}