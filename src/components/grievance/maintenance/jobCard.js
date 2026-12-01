/*
 * GBU "Construction & Maintenance Stream — Job Card", built from a maintenance
 * ticket. Same columns as the paper form; every field the ticket already knows
 * is filled in, the rest (signatures, abstract) stay blank for hand-filling.
 * Downloaded through the browser's print dialog ("Save as PDF").
 */

const IST = 'Asia/Kolkata';
const PAYMENT_ROWS = 12;
const ABSTRACT_ROWS = 15;

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// 'YYYY-MM-DD' (IST) for a timestamp, or the DATE string as is.
const istDateKey = (value) => {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return String(value);
  return new Intl.DateTimeFormat('en-CA', { timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
};

const formatKey = (value, separator) => {
  const key = istDateKey(value);
  if (!key) return '';
  const [year, month, day] = key.split('-');
  return [day, month, year].join(separator);
};

const daysBetween = (fromKey, toKey) => {
  if (!fromKey || !toKey) return '';
  const diff = Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / 86400000);
  return diff >= 0 ? String(diff) : '';
};

// Financial year (April–March) of a date, e.g. 2026-27.
const financialYear = (value) => {
  const key = istDateKey(value || new Date());
  const [year, month] = key.split('-').map(Number);
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
};

// Which "Type of Complaint" box is ticked for each issue type.
const COMPLAINT_TYPE_FOR_ISSUE = {
  electrical: ['Electrical'],
  lift_hvac: ['AC', 'Lift'],
  water: ['Water Supply'],
  plumbing: ['Water Supply'],
};
const COMPLAINT_TYPES = ['Electrical', 'AC', 'Lift', 'Water Supply', 'Any Other'];

// Shows "a/b" with the option that doesn't apply struck through (both plain when unknown).
const choice = (first, second, firstApplies) => {
  if (firstApplies === null || firstApplies === undefined) return `${first}/${second}`;
  return firstApplies ? `<b>${first}</b>/<s>${second}</s>` : `<s>${first}</s>/<b>${second}</b>`;
};

const blankRows = (count, columns) =>
  Array.from({ length: count }, () => `<tr>${'<td>&nbsp;</td>'.repeat(columns)}</tr>`).join('');

export const buildJobCardHtml = (ticket, logoUrl) => {
  const tradeLetter = ticket.trade === 'electrical' ? 'E' : 'C';
  const tradeName = ticket.trade === 'electrical' ? 'Electrical' : 'Civil';
  const serial = String(ticket.ticket_id || '').split('-').pop();
  const issuedOn = ticket.vendor_assigned_at || ticket.created_at;
  const jobCardNo = `GBU/ADMN/DW/ADE(${tradeLetter})/${financialYear(issuedOn)}/${serial}`;

  const ticked = COMPLAINT_TYPE_FOR_ISSUE[ticket.issue_type] || ['Any Other'];
  const typeCells = COMPLAINT_TYPES.map((type) => {
    const on = ticked.includes(type);
    const extra = on && type === 'Any Other' && ticket.sub_category ? ` (${escapeHtml(ticket.sub_category)})` : '';
    return `<td class="type ${on ? 'on' : ''}">${on ? '&#10004; ' : ''}${type}${extra}</td>`;
  }).join('');

  const location = [ticket.complaint_for, ticket.location_label, ticket.exact_location].filter(Boolean).join(' / ');
  const assignedKey = istDateKey(ticket.vendor_assigned_at);
  const completionDays = daysBetween(assignedKey, ticket.approved_completion_date ? String(ticket.approved_completion_date).slice(0, 10) : '');
  const contractor = [ticket.assigned_vendor_company, ticket.assigned_vendor_name].filter(Boolean).join(' — ');
  const completedKey = istDateKey(ticket.work_completed_at);

  const onTime = completedKey && ticket.approved_completion_date
    ? completedKey <= String(ticket.approved_completion_date).slice(0, 10)
    : null;
  // Closed = the JE verified the work as satisfactory.
  const satisfactory = ticket.stage === 'closed' ? true : null;
  const isElectrical = ticket.issue_type === 'electrical';

  const items = Array.isArray(ticket.job_card_items) ? ticket.job_card_items : [];
  const paymentRows = items
    .map((item, index) => `<tr><td class="c">${index + 1}</td><td>${escapeHtml(item.description)}</td><td class="c">${escapeHtml(isElectrical ? item.uom : item.no)}</td><td class="c">${escapeHtml(item.quantity)}</td></tr>`)
    .join('') + blankRows(Math.max(PAYMENT_ROWS - items.length, 0), 4);

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Job Card ${escapeHtml(ticket.ticket_id)}</title>
<style>
  @page { size: A4; margin: 14mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Book Antiqua', Palatino, 'Palatino Linotype', Georgia, serif; font-size: 12.5px; color: #000; margin: 0; }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: auto; }
  .head { display: flex; align-items: center; gap: 14px; background: #f3f3f3; padding: 8px 12px; margin: 0 6px 14px; }
  .head img { width: 84px; height: 84px; object-fit: contain; }
  .head .hi { font-size: 26px; line-height: 1.1; }
  .head .en { font-family: Arial, Helvetica, sans-serif; font-size: 26px; font-weight: 600; letter-spacing: .5px; }
  .head .tag { font-family: Arial, Helvetica, sans-serif; font-size: 15px; color: #555; }
  h1 { text-align: center; font-size: 17px; margin: 0; }
  h2 { text-align: center; font-size: 14px; margin: 2px 0 14px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
  td, th { border: 1px solid #000; padding: 3px 7px; vertical-align: top; }
  th { font-style: italic; }
  .label { width: 27%; font-weight: bold; }
  .sec { font-weight: bold; margin: 10px 0 2px; }
  .box td { height: 34px; }
  .type { font-style: italic; }
  .type.on { font-weight: bold; font-style: normal; }
  .c { text-align: center; }
  .sign { text-align: right; font-weight: bold; margin: 26px 0 8px; }
  .sign.tight { margin-top: 14px; }
  .row { display: flex; justify-content: space-between; font-weight: bold; margin: 8px 0 4px; }
  .grid td { height: 22px; }
</style></head>
<body>
<div class="page">
  <div class="head">
    <img src="${escapeHtml(logoUrl)}" alt="GBU">
    <div><div class="hi">गौतम बुद्ध विश्वविद्यालय</div><div class="en">GAUTAM BUDDHA UNIVERSITY</div><div class="tag">An Ultimate Destination for Higher Learning</div></div>
  </div>
  <h1>Construction &amp; Maintenance Stream</h1>
  <h2>Job Card</h2>

  <table>
    <tr><td class="label">Job Card No.</td><td>${escapeHtml(jobCardNo)}</td></tr>
    <tr><td class="label">Date</td><td>${formatKey(issuedOn, '.')}</td></tr>
    <tr><td class="label">Complain ID</td><td>${escapeHtml(ticket.ticket_id)}</td></tr>
    <tr><td class="label">Name of Indenter</td><td>${escapeHtml(ticket.submitter_name)}</td></tr>
    <tr><td class="label">Contact No</td><td>${escapeHtml(ticket.submitter_contact)}</td></tr>
    <tr><td class="label">Date of Indent</td><td>${formatKey(ticket.created_at, '-')}</td></tr>
  </table>

  <div class="sec">Location Details</div>
  <table class="box"><tr><td>${escapeHtml(location)}</td></tr></table>

  <div class="sec">Complaint Details</div>
  <table>
    <tr><td colspan="6" class="type"><i>Type of Complaint</i></td></tr>
    <tr><td style="width:16%"></td>${typeCells}</tr>
    <tr><td><b><i>Brief Description</i></b></td><td colspan="5">${escapeHtml(ticket.description)}</td></tr>
    <tr><td><b><i>Completion Time (Days)</i></b></td><td colspan="5">${escapeHtml(completionDays)}</td></tr>
  </table>

  <table>
    <tr><td colspan="2"><b>Assignment Details</b></td></tr>
    <tr><td style="width:36%">Assigned to</td><td>${escapeHtml(ticket.assigned_je_name)}</td></tr>
    <tr><td>Designation</td><td>${escapeHtml(ticket.assigned_je_designation)}</td></tr>
  </table>

  <div class="row"><span>Date: ${formatKey(ticket.vendor_assigned_at, '.')}</span><span>Additional Director (${tradeName})</span></div>
  <table><tr><td style="width:36%">Contractor/Agency/Name of Electrician</td><td>${escapeHtml(contractor)}</td></tr></table>

  <p class="sign">Signature of Assignee with date</p>
  <p class="sign tight">Signature of Contractor/Agency with date</p>

  <div class="sec">Completion Details</div>
  <table><tr><td style="width:36%">Date of Completion</td><td>${formatKey(ticket.work_completed_at, '.')}</td></tr></table>
  <p class="sign tight">Signature of Contractor/Agency with date</p>
  <table class="box"><tr><td>The work is completed and it is found satisfactory.</td></tr></table>

  <p class="sign">Signature of Assignee with date</p>
  <p class="sign tight">Additional Director (${tradeName})</p>
</div>

<div class="page">
  <h2 style="margin-top:0">Payment Details</h2>
  <table class="grid">
    <tr><th style="width:9%">S. No.</th><th>Description</th><th style="width:13%">${isElectrical ? 'UoM' : 'No.'}</th><th style="width:18%">Quantity</th></tr>
    ${paymentRows}
  </table>

  <table><tr><td>
    The work is ${choice('completed', 'not completed', onTime)} in the scheduled time.<br>
    The work is found ${choice('Satisfactory', 'Unsatisfactory', satisfactory)}.
  </td></tr></table>

  <p class="sign">Signature of Indenter with date</p>
  <h2 style="margin:4px 0 6px">Abstract</h2>
  <table class="grid">
    <tr><th style="width:9%">S. No.</th><th>Description</th><th style="width:7%">Unit</th><th style="width:10%">Rate (&#8377;)</th><th style="width:11%">Quantity</th><th style="width:13%">Amount (&#8377;)</th><th style="width:12%">Reference</th></tr>
    ${blankRows(ABSTRACT_ROWS, 7)}
  </table>

  <p class="sign">Signature of Contractor/Agency with date</p>
  <p class="sign tight">Signature of Assignee with date</p>
  <p class="sign tight">Additional Director (${tradeName})</p>
</div>
</body></html>`;
};

// Prints the job card from a hidden frame; the browser's dialog offers "Save as PDF".
export const downloadJobCard = (ticket) => {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.appendChild(frame);

  const doc = frame.contentWindow.document;
  doc.open();
  doc.write(buildJobCardHtml(ticket, `${window.location.origin}/assets/logo1.png`));
  doc.close();

  let printed = false;
  const print = () => {
    if (printed) return;
    printed = true;
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 1000);
  };
  const logo = doc.querySelector('img');
  if (logo && !logo.complete) {
    logo.addEventListener('load', print);
    logo.addEventListener('error', print);
    setTimeout(print, 3000);
  } else {
    print();
  }
};
