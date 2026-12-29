export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const keyId = String(process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!keyId || !keySecret) {
    return res.status(503).json({
      error: 'Razorpay credentials (VITE_RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured on server.',
    });
  }

  const amountPaise = Math.round(Number(req.body?.amount || 0));
  const currency = String(req.body?.currency || 'INR');
  const receipt = String(req.body?.receipt || `AGM-${Date.now()}`).slice(0, 40);

  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    return res.status(400).json({ error: 'Amount must be at least ₹1 (100 paise).' });
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpResp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency,
        receipt,
        payment_capture: 1,
      }),
    });

    const data = await rzpResp.json();
    if (!rzpResp.ok) {
      return res.status(rzpResp.status).json({
        error: data?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    return res.status(200).json({
      ok: true,
      order_id: data.id,
      amount: data.amount,
      currency: data.currency,
    });
  } catch (err) {
    return res.status(500).json({ error: `Razorpay order creation failed: ${err.message}` });
  }
}
