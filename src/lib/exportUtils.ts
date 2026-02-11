import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";

type Payment = Tables<"tax_payments">;

const columns = [
  "Invoice Date",
  "Company",
  "Vendor Name",
  "Vendor Code",
  "Requested",
  "Approved",
  "Deducted",
  "Status",
  "PayDD Case ID",
  "Cheque #",
  "Remarks",
];

const toRow = (p: Payment) => [
  p.invoice_date ? format(new Date(p.invoice_date), "dd/MM/yyyy") : "",
  p.company,
  p.vendor_name || "",
  p.vendor_code || "",
  p.requested_amount,
  p.approved_amount,
  p.deducted_amount ?? 0,
  p.status,
  p.po_number || "",
  p.cheque_number || "",
  p.remarks || "",
];

export function exportToExcel(payments: Payment[], filename = "tax-payments") {
  const data = [columns, ...payments.map(toRow)];
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Tax Payments");
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportToPdf(payments: Payment[], filename = "tax-payments") {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.text("Tax Payments Weekly Report", 14, 15);

  const totalRequested = payments.reduce((s, p) => s + p.requested_amount, 0);
  const totalApproved = payments.reduce((s, p) => s + p.approved_amount, 0);
  const totalDeducted = payments.reduce((s, p) => s + (p.deducted_amount ?? 0), 0);

  doc.setFontSize(10);
  doc.text(`Total Requested: Rs ${totalRequested.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 14, 24);
  doc.text(`Total Approved: Rs ${totalApproved.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 100, 24);
  doc.text(`Total Deducted: Rs ${totalDeducted.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 190, 24);

  autoTable(doc, {
    head: [columns],
    body: payments.map(toRow),
    startY: 30,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [41, 65, 107] },
  });

  doc.save(`${filename}.pdf`);
}
