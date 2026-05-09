/**
 * generateReceiptHTML
 * Produces a self-contained HTML string styled like a thermal POS/pharmacy receipt.
 * This is injected into a hidden BrowserWindow and printed directly — no UI chrome.
 */
export function generateReceiptHTML(ticket, settings = {}) {
  const parkName = settings.park_name || 'PARK TICKETING'
  const parkAddress = settings.park_address || ''
  const parkPhone = settings.park_phone || ''
  const currency = settings.currency || 'PKR'
  const footer = settings.receipt_footer || 'Thank you for visiting!'

  const issuedAt = ticket.issued_at
    ? new Date(ticket.issued_at).toLocaleString('en-PK', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })

  const unitPrice = Number(ticket.unit_price || 0).toFixed(2)
  const discPercent = Number(ticket.discount_percent || 0)
  const discAmount = Number(ticket.discount_amount || 0).toFixed(2)
  const totalAmount = Number(ticket.total_amount || 0).toFixed(2)
  const quantity = Number(ticket.quantity || 1)

  const hasDiscount = discPercent > 0

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Receipt</title>
<style>
  /* ── Reset ─────────────────────────────────── */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Thermal receipt dimensions ────────────── */
  /* 80 mm thermal paper → 302px at 96 dpi        */
  @page {
    size: 80mm auto;
    margin: 0;
  }

  html, body {
    width: 80mm;
    margin: 0 auto;
    padding: 0;
    background: #fff;
    font-family: 'Courier New', Courier, monospace;
    font-size: 11px;
    color: #000;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .receipt {
    width: 100%;
    padding: 4mm 4mm 6mm;
  }

  /* ── Header ─────────────────────────────────── */
  .header {
    text-align: center;
    border-bottom: 1px dashed #000;
    padding-bottom: 3mm;
    margin-bottom: 3mm;
  }
  .header .park-name {
    font-size: 15px;
    font-weight: 900;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .header .park-sub {
    font-size: 10px;
    margin-top: 1mm;
    line-height: 1.4;
  }

  /* ── Ticket badge ───────────────────────────── */
  .ticket-badge {
    text-align: center;
    margin: 3mm 0;
    padding: 2mm;
    border: 1px solid #000;
  }
  .ticket-badge .type-name {
    font-size: 13px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .ticket-badge .ticket-no {
    font-size: 10px;
    margin-top: 1mm;
    letter-spacing: 1px;
  }

  /* ── Data rows ──────────────────────────────── */
  .section {
    border-bottom: 1px dashed #000;
    padding-bottom: 3mm;
    margin-bottom: 3mm;
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    line-height: 1.9;
  }
  .row .label  { color: #333; }
  .row .value  { font-weight: 700; text-align: right; }
  .row.indent  { padding-left: 4mm; font-size: 10px; }

  /* ── Total ──────────────────────────────────── */
  .total-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 1mm;
  }
  .total-row .total-label {
    font-size: 13px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .total-row .total-value {
    font-size: 16px;
    font-weight: 900;
  }

  .saved {
    text-align: center;
    font-size: 10px;
    margin-top: 2mm;
    border: 1px solid #000;
    padding: 1mm;
    letter-spacing: 0.5px;
  }

  /* ── Footer ─────────────────────────────────── */
  .footer {
    text-align: center;
    margin-top: 3mm;
    padding-top: 3mm;
    border-top: 1px dashed #000;
    font-size: 10px;
    line-height: 1.6;
  }
  .footer .thanks {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 1mm;
  }

  /* ── Barcode placeholder (visual dashes) ─────── */
  .barcode {
    text-align: center;
    margin: 3mm 0 1mm;
    font-size: 28px;
    letter-spacing: -1px;
    font-family: 'Libre Barcode 39', 'Courier New', monospace;
    line-height: 1;
  }
  .barcode-text {
    text-align: center;
    font-size: 9px;
    letter-spacing: 2px;
  }

  /* ── Cut line ───────────────────────────────── */
  .cut {
    text-align: center;
    font-size: 9px;
    color: #999;
    margin-top: 3mm;
    letter-spacing: 2px;
  }
</style>
</head>
<body>
<div class="receipt">

  <!-- ── HEADER ── -->
  <div class="header">
    <div class="park-name">${escapeHtml(parkName)}</div>
    ${parkAddress ? `<div class="park-sub">${escapeHtml(parkAddress)}</div>` : ''}
    ${parkPhone ? `<div class="park-sub">Tel: ${escapeHtml(parkPhone)}</div>` : ''}
  </div>

  <!-- ── TICKET BADGE ── -->
  <div class="ticket-badge">
    <div class="type-name">${escapeHtml(ticket.type_name || 'TICKET')}</div>
    <div class="ticket-no">${escapeHtml(ticket.ticket_number || '')}</div>
  </div>

  <!-- ── DETAILS ── -->
  <div class="section">
    <div class="row">
      <span class="label">Date / Time</span>
      <span class="value">${issuedAt}</span>
    </div>
    ${
      ticket.visitor_name
        ? `
    <div class="row">
      <span class="label">Visitor</span>
      <span class="value">${escapeHtml(ticket.visitor_name)}</span>
    </div>`
        : ''
    }
    <div class="row">
      <span class="label">Payment</span>
      <span class="value">${escapeHtml(ticket.payment_method || 'Cash')}</span>
    </div>
  </div>

  <!-- ── PRICE BREAKDOWN ── -->
  <div class="section">
    <div class="row">
      <span class="label">Unit Price</span>
      <span class="value">${currency} ${unitPrice}</span>
    </div>
    <div class="row">
      <span class="label">Quantity</span>
      <span class="value">x ${quantity}</span>
    </div>
    ${
      hasDiscount
        ? `
    <div class="row">
      <span class="label">Subtotal</span>
      <span class="value">${currency} ${(Number(unitPrice) * quantity).toFixed(2)}</span>
    </div>
    <div class="row">
      <span class="label">Discount (${discPercent}%)</span>
      <span class="value">- ${currency} ${discAmount}</span>
    </div>`
        : ''
    }
  </div>

  <!-- ── TOTAL ── -->
  <div class="total-row">
    <span class="total-label">TOTAL</span>
    <span class="total-value">${currency} ${totalAmount}</span>
  </div>
  ${
    hasDiscount
      ? `
  <div class="saved">*** YOU SAVED ${currency} ${discAmount} ***</div>`
      : ''
  }

  <!-- ── FOOTER ── -->
  <div class="footer">
    <div class="thanks">${escapeHtml(footer)}</div>
    ${ticket.notes ? `<div>${escapeHtml(ticket.notes)}</div>` : ''}
  </div>

  <div class="cut">- - - - - - - - - - - - - - -</div>
</div>
</body>
</html>`
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
