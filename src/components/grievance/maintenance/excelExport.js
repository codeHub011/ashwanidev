/*
 * Maintenance tickets -> real .xlsx file, built in the browser without any
 * library: a minimal SpreadsheetML workbook packed in an uncompressed ZIP.
 */
import { STAGE_META, SEVERITY_META, formatDate, formatDateTime } from './maintenanceMeta';

const encoder = new TextEncoder();

// ── ZIP (store only) ──
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes) => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const zip = (files) => {
  const chunks = [];
  const central = [];
  let offset = 0;
  files.forEach(({ name, data }) => {
    const nameBytes = encoder.encode(name);
    const crc = crc32(data);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true);
    chunks.push(new Uint8Array(local.buffer), nameBytes, data);

    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(8, 0x0800, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, data.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, nameBytes.length, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), nameBytes);

    offset += 30 + nameBytes.length + data.length;
  });

  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
};

// ── Workbook ──
const xmlText = (value) =>
  String(value ?? '')
    // Characters XML 1.0 does not allow.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const columnName = (index) => {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
};

const buildSheet = (header, rows, widths) => {
  const line = (cells, rowIndex, style) =>
    `<row r="${rowIndex}">${cells
      .map((value, col) => `<c r="${columnName(col)}${rowIndex}" t="inlineStr"${style ? ` s="${style}"` : ''}><is><t xml:space="preserve">${xmlText(value)}</t></is></c>`)
      .join('')}</row>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>${widths.map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`).join('')}</cols>
<sheetData>${line(header, 1, 1)}${rows.map((row, i) => line(row, i + 2, 0)).join('')}</sheetData>
</worksheet>`;
};

const STATIC_PARTS = {
  '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`,
  '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="Tickets" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
  'xl/_rels/workbook.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
  // Style 1 = bold header with a grey fill.
  'xl/styles.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>
</styleSheet>`,
};

// ── Ticket columns ──
const slotText = (key) => {
  const toLabel = (time) => {
    const [h, m] = String(time).split(':').map(Number);
    return Number.isNaN(h) ? time : `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };
  const [from, to] = String(key || '').split('-');
  return to ? `${toLabel(from)} – ${toLabel(to)}` : '';
};
const dateTime = (value) => (value ? formatDateTime(value) : '');
const date = (value) => (value ? formatDate(value) : '');

const COLUMNS = [
  ['Ticket ID', 18, (t) => t.ticket_id],
  ['Submitted on', 20, (t) => dateTime(t.created_at)],
  ['Complaint for', 14, (t) => t.complaint_for],
  ['Location', 26, (t) => t.location_label],
  ['Exact location', 30, (t) => t.exact_location],
  ['Issue type', 14, (t) => t.sub_category],
  ['Severity', 14, (t) => SEVERITY_META[t.severity_level]?.label || ''],
  ['Complaint', 45, (t) => t.description],
  ['Raised by', 22, (t) => t.submitter_name],
  ['Mobile No.', 15, (t) => t.submitter_contact],
  ['Time slot 1', 20, (t) => slotText(t.preferred_slot_1)],
  ['Time slot 2', 20, (t) => slotText(t.preferred_slot_2)],
  ['Status', 28, (t) => STAGE_META[t.stage]?.label || t.stage_label || t.stage],
  ['JE', 24, (t) => t.assigned_je_name],
  ['Vendor', 22, (t) => t.assigned_vendor_name],
  ['Vendor company', 26, (t) => t.assigned_vendor_company],
  ['Site visit due', 20, (t) => dateTime(t.site_visit_due_at)],
  ['Site visited on', 20, (t) => dateTime(t.site_visit_at)],
  ['Inspection report', 40, (t) => t.inspection_report],
  ['Expected completion date', 16, (t) => date(t.vendor_estimated_date)],
  ['Approved completion date', 16, (t) => date(t.approved_completion_date)],
  ['Work completed on', 20, (t) => dateTime(t.work_completed_at)],
  ['Closed on', 20, (t) => (t.stage === 'closed' ? dateTime(t.closed_at) : '')],
  ['Escalated on', 20, (t) => dateTime(t.escalated_at)],
  ['Escalation reason', 35, (t) => t.escalation_reason],
  ['Rejected on', 20, (t) => dateTime(t.rejected_at)],
  ['Rejection reason', 35, (t) => (t.stage === 'rejected' ? t.admin_remark : '')],
  ['Follow-ups', 10, (t) => t.follow_up_count ?? ''],
  ['Reworks', 10, (t) => t.rework_count ?? ''],
  ['Last updated', 20, (t) => dateTime(t.updated_at)],
];

export const downloadTicketsExcel = (tickets, fileName = 'maintenance-tickets') => {
  const sheet = buildSheet(
    COLUMNS.map(([title]) => title),
    tickets.map((ticket) => COLUMNS.map(([, , value]) => value(ticket))),
    COLUMNS.map(([, width]) => width)
  );
  const parts = { ...STATIC_PARTS, 'xl/worksheets/sheet1.xml': sheet };
  const blob = zip(Object.entries(parts).map(([name, text]) => ({ name, data: encoder.encode(text) })));

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
