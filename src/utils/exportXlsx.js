import { companies } from "../data/companies.js";

const COMPANY_MAP = Object.fromEntries(companies.map((c) => [c.id, c.name]));

const CATEGORY_LABELS = {
  transport: "Transport",
  office: "Office Supplies",
  meals: "Meals & Beverages",
  medical: "Medical",
  other: "Other",
};

const DEPARTMENT_LABELS = {
  "marketing-sales": "Marketing & Sales",
  "hr-ga": "HR & GA",
  "admin-finance": "Admin & Finance",
};

const EXPENSE_TYPE_LABELS = {
  operational: "Operational",
  entertainment: "Entertainment",
  project: "Project Expense",
  procurement: "Procurement",
  "cash-advance": "Cash Advance",
};

const ACCOUNT_TYPE_LABELS = {
  transfer: "Transfer",
  rekening: "Bank Transfer",
  va: "Virtual Account",
  cash: "Cash",
  "check-giro": "Check / Giro",
};

const STATUS_LABELS = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

const REQUEST_FILE_PREFIX = {
  reimbursement: "reimbursements",
  procurement: "procurements",
  "cash-advance": "cash-advances",
};

const REQUEST_SHEET_NAME = {
  reimbursement: "Reimbursement List",
  procurement: "Procurement List",
  "cash-advance": "Cash Advance List",
};

const encoder = new TextEncoder();

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date = new Date()) {
  const year = Math.max(date.getFullYear(), 1980);
  const dosDate =
    ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const dosTime =
    (date.getHours() << 11) |
    (date.getMinutes() << 5) |
    Math.floor(date.getSeconds() / 2);
  return { dosDate, dosTime };
}

function createZip(entries) {
  const { dosDate, dosTime } = getDosDateTime();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes =
      entry.data instanceof Uint8Array
        ? entry.data
        : encoder.encode(String(entry.data));
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, dataBytes);
    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const result = new Uint8Array(totalSize);
  let pos = 0;
  for (const part of localParts) {
    result.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    result.set(part, pos);
    pos += part.length;
  }
  result.set(eocd, pos);
  return result;
}

function stripInvalidXmlChars(value) {
  const str = String(value ?? "");
  let clean = "";
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (
      code === 0x09 ||
      code === 0x0a ||
      code === 0x0d ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd) ||
      (code >= 0xd800 && code <= 0xdbff) ||
      (code >= 0xdc00 && code <= 0xdfff)
    ) {
      clean += str[i];
    }
  }
  return clean;
}

function escapeXml(value) {
  return stripInvalidXmlChars(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function colIndexToLetter(index) {
  let num = index + 1;
  let letter = "";
  while (num > 0) {
    const rem = (num - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    num = Math.floor((num - 1) / 26);
  }
  return letter;
}

function sanitizeSheetName(name) {
  const cleaned = String(name || "Sheet1")
    .replace(/[\\/?*[\]:]/g, " ")
    .trim();
  return (cleaned || "Sheet1").slice(0, 31);
}

function buildStylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="#,##0"/>
  </numFmts>
  <fonts count="5">
    <font>
      <sz val="10"/>
      <color rgb="FF0F172A"/>
      <name val="Calibri"/>
    </font>
    <font>
      <b/>
      <sz val="10"/>
      <color rgb="FFFFFFFF"/>
      <name val="Calibri"/>
    </font>
    <font>
      <b/>
      <sz val="10"/>
      <color rgb="FF0F172A"/>
      <name val="Calibri"/>
    </font>
    <font>
      <b/>
      <sz val="14"/>
      <color rgb="FF14253E"/>
      <name val="Calibri"/>
    </font>
    <font>
      <b/>
      <sz val="10"/>
      <color rgb="FF475569"/>
      <name val="Calibri"/>
    </font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill>
      <patternFill patternType="solid">
        <fgColor rgb="FF14253E"/>
        <bgColor indexed="64"/>
      </patternFill>
    </fill>
    <fill>
      <patternFill patternType="solid">
        <fgColor rgb="FFF1F5F9"/>
        <bgColor indexed="64"/>
      </patternFill>
    </fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="9">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1">
      <alignment vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <xf numFmtId="164" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;
}

function renderInlineStringCell(ref, value, styleId) {
  const escaped = escapeXml(value);
  return `<c r="${ref}" s="${styleId}" t="inlineStr"><is><t xml:space="preserve">${escaped}</t></is></c>`;
}

function renderNumberCell(ref, value, styleId) {
  const num = Number(value);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `<c r="${ref}" s="${styleId}"><v>${safeNum}</v></c>`;
}

export function buildXlsxBytes({
  sheetName,
  title,
  exportedBy,
  exportedAt,
  columns,
  rows,
  totalRow,
}) {
  const safeSheetName = sanitizeSheetName(sheetName);
  const colCount = columns.length;
  const lastCol = colIndexToLetter(Math.max(colCount - 1, 0));
  const hasMeta = Boolean(title || exportedBy || exportedAt);
  const headerRowNum = hasMeta ? 5 : 1;
  const dataFirstRow = headerRowNum + 1;
  const dataLastRow = headerRowNum + rows.length;
  const totalSheetRow = totalRow ? dataLastRow + 1 : dataLastRow;

  const colWidths = columns.map((col, colIdx) => {
    let maxLen = String(col.label ?? "").length;
    for (const row of rows) {
      const val = row[colIdx];
      const text =
        col.type === "currency"
          ? Math.round(Number(val) || 0).toLocaleString("en-US")
          : String(val ?? "");
      if (text.length > maxLen) maxLen = text.length;
    }
    if (totalRow && colIdx === totalRow.sumColIndex) {
      const sumText = Math.round(Number(totalRow.total) || 0).toLocaleString(
        "en-US"
      );
      if (sumText.length > maxLen) maxLen = sumText.length;
    }
    const minWidth = hasMeta && colIdx === 0 ? 14 : 10;
    const width = Math.min(Math.max(maxLen + 3, minWidth), 45);
    return `<col min="${colIdx + 1}" max="${colIdx + 1}" width="${width}" customWidth="1"/>`;
  });

  const sheetRows = [];
  const mergeRefs = [];

  if (hasMeta) {
    const metaValEndIdx = Math.min(colCount - 1, 4);
    const metaValEndCol = colIndexToLetter(Math.max(metaValEndIdx, 1));
    sheetRows.push(
      `<row r="1" ht="28" customHeight="1">${renderInlineStringCell("A1", title || safeSheetName, 6)}</row>`,
      `<row r="2" ht="19" customHeight="1">${renderInlineStringCell("A2", "Exported By", 7)}${renderInlineStringCell("B2", exportedBy || "-", 8)}</row>`,
      `<row r="3" ht="19" customHeight="1">${renderInlineStringCell("A3", "Exported At", 7)}${renderInlineStringCell("B3", exportedAt || "-", 8)}</row>`,
      `<row r="4" ht="10" customHeight="1"/>`
    );
    if (colCount > 1) {
      mergeRefs.push(`A1:${lastCol}1`);
    }
    if (metaValEndIdx > 1) {
      mergeRefs.push(`B2:${metaValEndCol}2`, `B3:${metaValEndCol}3`);
    }
  }

  const headerCells = columns
    .map((col, colIdx) =>
      renderInlineStringCell(
        `${colIndexToLetter(colIdx)}${headerRowNum}`,
        col.label,
        1
      )
    )
    .join("");
  sheetRows.push(
    `<row r="${headerRowNum}" ht="24" customHeight="1">${headerCells}</row>`
  );

  rows.forEach((row, rowIdx) => {
    const excelRow = dataFirstRow + rowIdx;
    const cells = columns
      .map((col, colIdx) => {
        const ref = `${colIndexToLetter(colIdx)}${excelRow}`;
        const value = row[colIdx];
        if (col.type === "currency") {
          return renderNumberCell(ref, value, 2);
        }
        if (col.type === "integer") {
          return renderNumberCell(ref, value, 3);
        }
        return renderInlineStringCell(ref, value ?? "", 0);
      })
      .join("");
    sheetRows.push(`<row r="${excelRow}">${cells}</row>`);
  });

  if (totalRow) {
    const excelRow = dataLastRow + 1;
    const sumColLetter = colIndexToLetter(totalRow.sumColIndex);
    const totalCells = columns
      .map((_, colIdx) => {
        const ref = `${colIndexToLetter(colIdx)}${excelRow}`;
        if (colIdx === totalRow.labelColIndex) {
          return renderInlineStringCell(ref, totalRow.label || "Total", 4);
        }
        if (colIdx === totalRow.sumColIndex) {
          const safeTotal = Number.isFinite(Number(totalRow.total))
            ? Number(totalRow.total)
            : 0;
          if (rows.length > 0) {
            return `<c r="${ref}" s="5"><f>SUM(${sumColLetter}${dataFirstRow}:${sumColLetter}${dataLastRow})</f><v>${safeTotal}</v></c>`;
          }
          return renderNumberCell(ref, 0, 5);
        }
        return renderInlineStringCell(ref, "", 4);
      })
      .join("");
    sheetRows.push(
      `<row r="${excelRow}" ht="22" customHeight="1">${totalCells}</row>`
    );
  }

  const mergeCellsXml =
    mergeRefs.length > 0
      ? `\n  <mergeCells count="${mergeRefs.length}">${mergeRefs
          .map((ref) => `<mergeCell ref="${ref}"/>`)
          .join("")}</mergeCells>`
      : "";

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastCol}${totalSheetRow}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="${headerRowNum}" topLeftCell="A${dataFirstRow}" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <cols>${colWidths.join("")}</cols>
  <sheetData>${sheetRows.join("")}</sheetData>
  <autoFilter ref="A${headerRowNum}:${lastCol}${dataLastRow}"/>${mergeCellsXml}
</worksheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${escapeXml(safeSheetName)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  return createZip([
    { name: "[Content_Types].xml", data: contentTypesXml },
    { name: "_rels/.rels", data: rootRelsXml },
    { name: "xl/workbook.xml", data: workbookXml },
    { name: "xl/_rels/workbook.xml.rels", data: workbookRelsXml },
    { name: "xl/styles.xml", data: buildStylesXml() },
    { name: "xl/worksheets/sheet1.xml", data: sheetXml },
  ]);
}

export function downloadXlsx({
  filename,
  sheetName,
  title,
  exportedBy,
  exportedAt,
  columns,
  rows,
  totalRow,
}) {
  const bytes = buildXlsxBytes({
    sheetName,
    title,
    exportedBy,
    exportedAt,
    columns,
    rows,
    totalRow,
  });
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function summarizeApprovals(approvals) {
  if (!Array.isArray(approvals) || approvals.length === 0) return "-";
  const rejected = approvals.find((a) => a.status === "rejected");
  if (rejected) {
    return `Rejected at ${rejected.label}${
      rejected.approver ? ` (${rejected.approver})` : ""
    }`;
  }
  const current = approvals.find((a) => a.status === "current");
  if (current) return `Awaiting ${current.label}`;
  if (approvals.every((a) => a.status === "completed")) return "Fully Approved";
  return "-";
}

function summarizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) return "-";
  const valid = items.filter(
    (item) => item.name?.trim() || Number(item.unitPrice) > 0
  );
  if (valid.length === 0) return "-";
  return valid
    .map((item) => {
      const qty = Number(item.qty) || 0;
      const unitPrice = Number(item.unitPrice) || 0;
      return `${item.name || "Item"} (${qty} x ${unitPrice.toLocaleString("id-ID")})`;
    })
    .join("; ");
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatExportTimestamp(value = new Date()) {
  if (typeof value === "string" && value.trim()) return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function buildReimbursementExportData(
  items = [],
  { requestType = "reimbursement", companyName, exportedBy, exportedAt } = {}
) {
  const columns = [
    { label: "No", type: "integer" },
    { label: "Request ID", type: "text" },
    { label: "Status", type: "text" },
    { label: "Approval Stage", type: "text" },
    { label: "Company", type: "text" },
    { label: "Department", type: "text" },
    { label: "Category", type: "text" },
    { label: "Expense Type", type: "text" },
    { label: "Submitted By", type: "text" },
  ];

  if (requestType === "procurement") {
    columns.push(
      { label: "Vendor Name", type: "text" },
      { label: "Due Date", type: "text" }
    );
  } else if (requestType === "cash-advance") {
    columns.push(
      { label: "Date Needed", type: "text" },
      { label: "Settlement Status", type: "text" }
    );
  } else {
    columns.push(
      { label: "Invoice Number", type: "text" },
      { label: "Transaction Date", type: "text" },
      { label: "Invoice Date", type: "text" }
    );
  }

  const amountColIndex = columns.length;
  columns.push(
    { label: "Amount (IDR)", type: "currency" },
    { label: "Payment Method", type: "text" },
    { label: "Bank Name", type: "text" },
    { label: "Account Number", type: "text" },
    { label: "Recipient Name", type: "text" },
    { label: "Payment Date", type: "text" },
    { label: "Description", type: "text" },
    { label: "Item Details", type: "text" }
  );

  let totalAmount = 0;
  const rows = items.map((r, idx) => {
    const amount = Number(r.amount) || 0;
    totalAmount += amount;

    const row = [
      idx + 1,
      r.reimbursementId || "-",
      STATUS_LABELS[r.status] || r.status || "-",
      summarizeApprovals(r.approvals),
      COMPANY_MAP[r.underPT] || r.underPT || "-",
      DEPARTMENT_LABELS[r.department] || r.department || "-",
      CATEGORY_LABELS[r.category] || r.category || "-",
      EXPENSE_TYPE_LABELS[r.typeExpense] || r.typeExpense || "-",
      r.submittedBy || "-",
    ];

    if (requestType === "procurement") {
      row.push(r.vendorName || "-", r.neededDate || "-");
    } else if (requestType === "cash-advance") {
      const settlementStatus =
        r.status !== "approved"
          ? "-"
          : r.settlement
          ? "Settled"
          : "Awaiting Settlement";
      row.push(r.neededDate || "-", settlementStatus);
    } else {
      row.push(
        r.invoiceNumber || "-",
        r.date || r.submittedDate?.slice(0, 10) || "-",
        r.invoiceDate || "-"
      );
    }

    row.push(
      amount,
      ACCOUNT_TYPE_LABELS[r.accountType] || r.accountType || "-",
      r.accountType === "cash"
        ? "-"
        : r.bankName
        ? r.bankName.toUpperCase()
        : "-",
      r.accountType === "cash" ? "-" : r.accountNumber || "-",
      r.accountName || "-",
      r.paymentDate || "-",
      r.description || "-",
      summarizeItems(r.items)
    );

    return row;
  });

  const baseTitle = REQUEST_SHEET_NAME[requestType] || "Reimbursement List";

  return {
    sheetName: baseTitle,
    title: companyName ? `${baseTitle} - ${companyName}` : baseTitle,
    exportedBy: exportedBy || "-",
    exportedAt: formatExportTimestamp(exportedAt),
    columns,
    rows,
    totalRow: {
      label: "Total",
      labelColIndex: amountColIndex - 1,
      sumColIndex: amountColIndex,
      total: totalAmount,
    },
  };
}

export function exportReimbursementsToXlsx(
  items = [],
  { requestType = "reimbursement", companyName, exportedBy } = {}
) {
  const prefix = REQUEST_FILE_PREFIX[requestType] || "reimbursements";
  const companySlug = slugify(companyName);
  const today = new Date().toISOString().split("T")[0];
  const filename = [prefix, companySlug, today].filter(Boolean).join("-") + ".xlsx";

  const data = buildReimbursementExportData(items, {
    requestType,
    companyName,
    exportedBy,
  });
  downloadXlsx({ filename, ...data });
}
