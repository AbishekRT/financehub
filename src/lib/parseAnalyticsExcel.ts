import * as XLSX from "xlsx";
import type { AnalyticsRow } from "./analyticsTypes";

/**
 * Column-name mapping – keys are normalised (lowercase, trimmed) header
 * text coming from the Excel sheet, values are the property keys on AnalyticsRow.
 *
 * We keep this explicit so small header variations (extra spaces, casing) are
 * handled gracefully without breaking the parser.
 */
const COLUMN_MAP: Record<string, keyof AnalyticsRow> = {
  "processed by": "processedBy",
  "letter date": "letterDate",
  "received date": "receivedDate",
  "envelop date": "envelopDate",
  "entity distributor?": "entityDistributor",
  "entity distributor": "entityDistributor",
  "vendor status": "vendorStatus",
  "tax invoice needed?": "taxInvoiceNeeded",
  "tax invoice needed": "taxInvoiceNeeded",
  comment: "comment",
  status: "status",
  region: "region",
  district: "district",
  am: "am",
  year: "year",
  system: "system",
  "acknowledgement sent": "acknowledgementSent",
  "vendor code": "vendorCode",
  "vendor name": "vendorName",
  "requested amount": "requestedAmount",
  "deduction - non availability / hoarding / wall painting": "deduction",
  "deduction": "deduction",
  "approved amount": "approvedAmount",
  "requested broad count": "requestedBroadCount",
  "approved broad count": "approvedBroadCount",
  remark: "remark",
  issues: "issues",
  "cheque #": "chequeNumber",
  "cheque number": "chequeNumber",
  "cheque sent to": "chequeSentTo",
  "cheque sent date": "chequeSentDate",
  "deduction letter": "deductionLetter",
  "received receipt": "receivedReceipt",
  "budget release date": "budgetReleaseDate",
  "po raised date": "poRaisedDate",
  "po request id": "poRequestId",
  "po number": "poNumber",
  ses: "ses",
  pts: "pts",
};

/** Parse an Excel date serial number or string into a JS Date, return null on failure */
function parseDate(value: unknown): Date | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value === "number") {
    // Excel serial date
    const utcDays = Math.floor(value - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(String(value));
  return isNaN(d.getTime()) ? null : d;
}

/** Parse a numeric value, return 0 on failure */
function parseNum(value: unknown): number {
  if (value == null || value === "") return 0;
  const n = Number(String(value).replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
}

function str(value: unknown): string {
  if (value == null) return "";
  return String(value).trim();
}

/**
 * Read an Excel file (ArrayBuffer) and return parsed AnalyticsRow[].
 * Uses the first sheet by default.
 */
export function parseAnalyticsExcel(buffer: ArrayBuffer): AnalyticsRow[] {
  const wb = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error("The Excel file has no sheets.");

  const sheet = wb.Sheets[sheetName];
  const rawRows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, {
    defval: "",
  });

  if (rawRows.length === 0) throw new Error("The Excel sheet is empty.");

  // Build a mapping from the actual header text → AnalyticsRow key
  const firstRow = rawRows[0];
  const headerKeys = Object.keys(firstRow);
  const resolvedMap: Record<string, keyof AnalyticsRow> = {};
  for (const hk of headerKeys) {
    const norm = hk.toLowerCase().trim();
    if (COLUMN_MAP[norm]) {
      resolvedMap[hk] = COLUMN_MAP[norm];
    }
  }

  const rows: AnalyticsRow[] = rawRows.map((raw) => {
    const row: Partial<AnalyticsRow> = {};

    for (const [excelHeader, rowKey] of Object.entries(resolvedMap)) {
      const val = raw[excelHeader];

      switch (rowKey) {
        case "receivedDate":
          row.receivedDate = parseDate(val);
          break;
        case "requestedAmount":
        case "deduction":
        case "approvedAmount":
        case "requestedBroadCount":
        case "approvedBroadCount":
          (row as any)[rowKey] = parseNum(val);
          break;
        case "year":
          row.year = val !== "" ? (typeof val === "number" ? val : str(val)) : "";
          break;
        default:
          (row as any)[rowKey] = str(val);
      }
    }

    return {
      processedBy: "",
      letterDate: null,
      receivedDate: null,
      envelopDate: null,
      entityDistributor: "",
      vendorStatus: "",
      taxInvoiceNeeded: "",
      comment: "",
      status: "",
      region: "",
      district: "",
      am: "",
      year: "",
      system: "",
      acknowledgementSent: "",
      vendorCode: "",
      vendorName: "",
      requestedAmount: 0,
      deduction: 0,
      approvedAmount: 0,
      requestedBroadCount: 0,
      approvedBroadCount: 0,
      remark: "",
      issues: "",
      chequeNumber: "",
      chequeSentTo: "",
      chequeSentDate: null,
      deductionLetter: "",
      receivedReceipt: "",
      budgetReleaseDate: null,
      poRaisedDate: null,
      poRequestId: "",
      poNumber: "",
      ses: "",
      pts: "",
      ...row,
    } as AnalyticsRow;
  });

  return rows;
}
