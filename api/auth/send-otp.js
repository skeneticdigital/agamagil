import crypto from 'crypto';
import nodemailer from 'nodemailer';

function signOtpToken(email, otp, secret) {
  const exp = Date.now() + 60 * 1000; // 60s window for delivery + typing
  const payload = `${email}|${otp}|${exp}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return Buffer.from(`${payload}|${sig}`).toString('base64url');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const smtpHost = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpFromName = String(process.env.SMTP_FROM_NAME || 'Agamagil').trim();

  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      error: 'Email SMTP is not configured in Vercel Environment Variables (SMTP_USER, SMTP_PASS).',
    });
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const secret = process.env.OTP_SECRET || smtpPass;
  const token = signOtpToken(email, otp, secret);

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"${smtpFromName}" <${smtpUser}>`,
      to: email,
      subject: `Agamagil — Your Verification OTP: ${otp}`,
      text: `Your Agamagil verification OTP is ${otp}. This code is valid for 30 seconds.`,
      html: `
        <div style="font-family:Georgia,serif;color:#123B2A;background:#F1EEE3;padding:28px;border-radius:10px;max-width:480px;margin:0 auto;border:1px solid #d9d2bf;">
          <h2 style="margin-top:0;color:#123B2A;">Agamagil Verification OTP</h2>
          <p style="line-height:1.6;">Use this 6-digit code to verify <strong>${email}</strong>:</p>
          <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#123B2A;background:#ffffff;padding:14px 20px;border-radius:8px;text-align:center;border:1px solid #d9d2bf;">${otp}</p>
          <p style="font-size:12px;color:#5A4B3C;">This OTP expires in <strong>30 seconds</strong>.</p>
        </div>
      `,
    });

    return res.status(200).json({ ok: true, token, expiresIn: 30 });
  } catch (err) {
    return res.status(500).json({ error: `Failed to send OTP email: ${err.message}` });
  }
}
