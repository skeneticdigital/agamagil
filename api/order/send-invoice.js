import nodemailer from 'nodemailer';

function formatNum(val) {
  const n = Number(val || 0);
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function buildA4InvoiceHtml(order) {
  const items = Array.isArray(order.items) ? order.items : [];
  const invoiceNo = order.invoiceNumber || order.id || 'AGM-000000';
  const invoiceDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const gstPct = Number(order.gstPercent ?? 5);
  const halfGst = gstPct / 2;

  let totalQty = 0;
  let totalTaxable = 0;
  let totalNet = 0;

  const rowsHtml = items
    .map((it, idx) => {
      const qty = Number(it.quantity || 1);
      const netUnit = Number(it.unitPrice || it.price || 0);
      const netAmt = netUnit * qty;
      const taxable = netAmt / (1 + gstPct / 100);
      totalQty += qty;
      totalTaxable += taxable;
      totalNet += netAmt;
      return `
        <tr>
          <td style="padding:7px 5px;border-left:1px solid #000;border-right:1px solid #000;text-align:center;">${idx + 1}</td>
          <td style="padding:7px 6px;border-right:1px solid #000;">${it.name || ''}</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:center;">${it.hsn || '0910'}</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:center;">${it.variantLabel || '-'}</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:center;">${qty}</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:right;">${formatNum(taxable / qty)}</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:right;">${formatNum(taxable)}</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:center;">${gstPct}%</td>
          <td style="padding:7px 5px;border-right:1px solid #000;text-align:right;">${formatNum(netAmt)}</td>
        </tr>
      `;
    })
    .join('');

  const fillerRows = Array.from({ length: Math.max(0, 8 - items.length) })
    .map(
      () => `
        <tr style="height:26px;">
          <td style="border-left:1px solid #000;border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
          <td style="border-right:1px solid #000;">&nbsp;</td>
        </tr>
      `
    )
    .join('');

  const cgstAmt = (totalNet - totalTaxable) / 2;
  const sgstAmt = (totalNet - totalTaxable) / 2;
  const roundedTotal = Math.round(totalNet);
  const roundOff = roundedTotal - totalNet;

  return `
    <div style="width:210mm;max-width:794px;margin:0 auto;padding:12px;background:#ffffff;color:#000000;font-family:Arial,Helvetica,sans-serif;box-sizing:border-box;">
      <div style="border:1px solid #000;">
        <!-- Top Brand + Seller Details -->
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="vertical-align:middle;padding:10px 14px;width:55%;">
              <div style="font-size:28px;font-weight:700;color:#123b2a;font-family:Georgia,serif;line-height:1.1;">Agamagil</div>
              <div style="font-size:11px;color:#6d2e03;margin-top:2px;">Pure, Honest Pantry Essentials</div>
            </td>
            <td style="vertical-align:top;text-align:right;font-size:11px;line-height:1.5;padding:8px 12px;width:45%;">
              <div><strong>GSTIN:</strong> ${order.sellerGstin || '33XXXXX0000X1ZX'}</div>
              <div><strong>Cell:</strong> +91 9894768496</div>
              <div>Kangeyam, Tamil Nadu, India</div>
              <div><strong>www.agamagil.com</strong></div>
            </td>
          </tr>
        </table>

        <!-- Sub-Header Strip -->
        <table style="width:100%;border-collapse:collapse;border-top:1px solid #000;border-bottom:1px solid #000;background:#e5e7eb;font-size:12px;font-weight:700;">
          <tr>
            <td style="width:30%;padding:5px 10px;text-align:center;border-right:1px solid #000;">ORIGINAL</td>
            <td style="width:40%;padding:5px 10px;text-align:center;border-right:1px solid #000;font-size:14px;">INVOICE</td>
            <td style="width:30%;padding:5px 10px;text-align:center;">${String(order.paymentMethod || 'ONLINE').toUpperCase()}</td>
          </tr>
        </table>

        <!-- Customer To + Invoice Meta -->
        <table style="width:100%;border-collapse:collapse;border-bottom:1px solid #000;font-size:11.5px;">
          <tr>
            <td style="vertical-align:top;width:52%;padding:8px 10px;border-right:1px solid #000;line-height:1.5;">
              <div><strong>To.</strong></div>
              <div style="font-weight:700;margin-top:2px;">${order.customerName || 'Customer'}</div>
              <div>${order.address || ''}</div>
              <div style="margin-top:4px;">Mobile: ${order.phone ? `+91 ${order.phone}` : '-'}</div>
              <div>Email: ${order.email || '-'}</div>
              <div>GSTIN: ${order.billingGstin || '-'}</div>
            </td>
            <td style="vertical-align:top;width:48%;padding:8px 10px;line-height:1.7;">
              <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
                <tr><td style="width:44%;"><strong>Invoice No</strong></td><td>: ${invoiceNo}</td></tr>
                <tr><td><strong>Invoice Date</strong></td><td>: ${invoiceDate}</td></tr>
                <tr><td><strong>Place of Supply</strong></td><td>: 33-Tamil Nadu</td></tr>
                <tr><td><strong>Payment Ref</strong></td><td>: ${order.paymentId || 'Paid'}</td></tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Line Items Table -->
        <table style="width:100%;border-collapse:collapse;font-size:11px;">
          <thead>
            <tr style="background:#e5e7eb;border-bottom:1px solid #000;">
              <th style="padding:6px 4px;border-right:1px solid #000;width:34px;">No</th>
              <th style="padding:6px 6px;border-right:1px solid #000;text-align:left;">Description</th>
              <th style="padding:6px 4px;border-right:1px solid #000;width:52px;">HSN</th>
              <th style="padding:6px 4px;border-right:1px solid #000;width:62px;">Weight</th>
              <th style="padding:6px 4px;border-right:1px solid #000;width:38px;">Qty</th>
              <th style="padding:6px 4px;border-right:1px solid #000;width:64px;text-align:right;">Rate</th>
              <th style="padding:6px 4px;border-right:1px solid #000;width:74px;text-align:right;">Taxable<br/>Amount</th>
              <th style="padding:6px 4px;border-right:1px solid #000;width:44px;">GST %</th>
              <th style="padding:6px 4px;width:76px;text-align:right;">Net Amount</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            ${fillerRows}
          </tbody>
          <tfoot>
            <tr style="border-top:1px solid #000;border-bottom:1px solid #000;font-weight:700;">
              <td colspan="4" style="padding:6px 8px;border-right:1px solid #000;">E. &amp; O.E <span style="float:right;">Total</span></td>
              <td style="padding:6px 4px;border-right:1px solid #000;text-align:center;">${totalQty}</td>
              <td style="padding:6px 4px;border-right:1px solid #000;"></td>
              <td style="padding:6px 4px;border-right:1px solid #000;text-align:right;">${formatNum(totalTaxable)}</td>
              <td style="padding:6px 4px;border-right:1px solid #000;"></td>
              <td style="padding:6px 4px;text-align:right;">${formatNum(totalNet)}</td>
            </tr>
          </tfoot>
        </table>

        <!-- GST Breakdown + Totals Summary -->
        <table style="width:100%;border-collapse:collapse;border-bottom:1px solid #000;font-size:10.5px;">
          <tr>
            <td style="vertical-align:top;width:62%;border-right:1px solid #000;padding:0;">
              <table style="width:100%;border-collapse:collapse;text-align:right;">
                <tr style="background:#f3f4f6;border-bottom:1px solid #000;font-weight:700;text-align:center;">
                  <td style="padding:4px;border-right:1px solid #000;">GST Rate</td>
                  <td style="padding:4px;border-right:1px solid #000;">Taxable</td>
                  <td style="padding:4px;border-right:1px solid #000;">CGST%</td>
                  <td style="padding:4px;border-right:1px solid #000;">Amount</td>
                  <td style="padding:4px;border-right:1px solid #000;">SGST%</td>
                  <td style="padding:4px;border-right:1px solid #000;">Amount</td>
                  <td style="padding:4px;border-right:1px solid #000;">IGST%</td>
                  <td style="padding:4px;">Amount</td>
                </tr>
                <tr style="border-bottom:1px solid #000;">
                  <td style="padding:4px;border-right:1px solid #000;text-align:center;">${gstPct}%</td>
                  <td style="padding:4px;border-right:1px solid #000;">${formatNum(totalTaxable)}</td>
                  <td style="padding:4px;border-right:1px solid #000;text-align:center;">${halfGst}%</td>
                  <td style="padding:4px;border-right:1px solid #000;">${formatNum(cgstAmt)}</td>
                  <td style="padding:4px;border-right:1px solid #000;text-align:center;">${halfGst}%</td>
                  <td style="padding:4px;border-right:1px solid #000;">${formatNum(sgstAmt)}</td>
                  <td style="padding:4px;border-right:1px solid #000;text-align:center;">0%</td>
                  <td style="padding:4px;">0.00</td>
                </tr>
                <tr style="font-weight:700;border-bottom:1px solid #000;">
                  <td style="padding:4px;border-right:1px solid #000;text-align:center;">Total</td>
                  <td style="padding:4px;border-right:1px solid #000;">${formatNum(totalTaxable)}</td>
                  <td style="padding:4px;border-right:1px solid #000;"></td>
                  <td style="padding:4px;border-right:1px solid #000;">${formatNum(cgstAmt)}</td>
                  <td style="padding:4px;border-right:1px solid #000;"></td>
                  <td style="padding:4px;border-right:1px solid #000;">${formatNum(sgstAmt)}</td>
                  <td style="padding:4px;border-right:1px solid #000;"></td>
                  <td style="padding:4px;">0.00</td>
                </tr>
              </table>
              <div style="padding:8px;font-size:11px;">
                <strong>Amount:</strong> INR ${formatNum(roundedTotal)} only
              </div>
            </td>
            <td style="vertical-align:top;width:38%;padding:0;">
              <table style="width:100%;border-collapse:collapse;font-size:11px;">
                <tr><td style="padding:4px 8px;">Gross Amount</td><td style="padding:4px 8px;text-align:right;">${formatNum(totalTaxable)}</td></tr>
                <tr><td style="padding:4px 8px;">ADD Total CGST</td><td style="padding:4px 8px;text-align:right;">${formatNum(cgstAmt)}</td></tr>
                <tr><td style="padding:4px 8px;">ADD Total SGST</td><td style="padding:4px 8px;text-align:right;">${formatNum(sgstAmt)}</td></tr>
                <tr><td style="padding:4px 8px;">ADD Total IGST</td><td style="padding:4px 8px;text-align:right;">0.00</td></tr>
                <tr><td style="padding:4px 8px;">Round Off</td><td style="padding:4px 8px;text-align:right;">${formatNum(roundOff)}</td></tr>
                <tr style="border-top:1px solid #000;font-weight:700;font-size:12.5px;background:#f3f4f6;">
                  <td style="padding:7px 8px;">Invoice Amount</td>
                  <td style="padding:7px 8px;text-align:right;">₹ ${formatNum(roundedTotal)}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Footer: Terms & Authorized Signatory -->
        <table style="width:100%;border-collapse:collapse;font-size:10.5px;">
          <tr>
            <td style="vertical-align:top;width:60%;padding:8px 10px;border-right:1px solid #000;line-height:1.5;">
              <div style="font-weight:700;margin-bottom:2px;">Terms &amp; Conditions</div>
              <div>Goods once sold can be returned/replaced only as per our Refund &amp; Return Policy.</div>
              <div>We are not responsible for damage &amp; shortage after delivery confirmation.</div>
              <div>Subject to Kangeyam / Tamil Nadu Jurisdiction.</div>
            </td>
            <td style="vertical-align:top;width:40%;padding:8px 10px;text-align:center;">
              <div style="font-weight:700;font-size:12px;">For AGAMAGIL</div>
              <div style="height:46px;"></div>
              <div style="font-weight:700;">Authorized Signatory</div>
            </td>
          </tr>
        </table>
      </div>
    </div>
  `;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const order = req.body?.order;
  const toEmail = String(order?.email || '').trim().toLowerCase();
  if (!order || !toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
    return res.status(400).json({ error: 'Valid order and customer email are required.' });
  }

  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const smtpHost = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpFromName = String(process.env.SMTP_FROM_NAME || 'Agamagil').trim();

  if (!smtpUser || !smtpPass) {
    return res.status(503).json({ error: 'Email SMTP is not configured.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const html = buildA4InvoiceHtml(order);
    await transporter.sendMail({
      from: `"${smtpFromName}" <${smtpUser}>`,
      to: toEmail,
      subject: `Agamagil Tax Invoice — ${order.id}`,
      text: `Thank you for your purchase! Your Agamagil order ${order.id} is confirmed.`,
      html,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: `Failed to send invoice email: ${err.message}` });
  }
}
