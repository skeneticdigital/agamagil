import crypto from 'crypto';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const email = String(req.body?.email || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  const token = String(req.body?.token || '').trim();

  if (!email || !otp || !token) {
    return res.status(400).json({ error: 'Missing email, OTP, or verification token.' });
  }

  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const secret = process.env.OTP_SECRET || smtpPass;
  if (!secret) {
    return res.status(503).json({ error: 'OTP verification is not configured on server.' });
  }

  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [tokEmail, tokOtp, tokExp, tokSig] = decoded.split('|');
    const payload = `${tokEmail}|${tokOtp}|${tokExp}`;
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    if (tokSig !== expectedSig) {
      return res.status(400).json({ error: 'Invalid verification token.' });
    }
    if (Date.now() > Number(tokExp)) {
      return res.status(400).json({ error: 'OTP expired. Please click Resend OTP.' });
    }
    if (tokEmail !== email || tokOtp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP. Please check your email and try again.' });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(400).json({ error: 'Invalid verification request.' });
  }
}
