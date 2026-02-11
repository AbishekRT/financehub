import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { format, startOfYear } from "date-fns";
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

export function exportToPdf(
  filteredPayments: Payment[],
  allPayments: Payment[],
  dateRange: { from?: Date; to?: Date },
  filename = "tax-payments-report"
) {
  const doc = new jsPDF({ orientation: "landscape" });
  const currentYear = new Date().getFullYear();
  const yearStart = startOfYear(new Date());

  // --- Title ---
  doc.setFontSize(18);
  doc.setTextColor(30, 64, 120);
  doc.text("GTM Hub — Weekly Tax Payment Report", 14, 18);

  doc.setDrawColor(30, 64, 120);
  doc.setLineWidth(0.5);
  doc.line(14, 22, 280, 22);

  // --- Year-to-Date Summary ---
  const ytdPayments = allPayments.filter((p) => new Date(p.created_at) >= yearStart);
  const ytdTotal = ytdPayments.length;
  const ytdCompleted = ytdPayments.filter((p) => p.status === "Completed").length;
  const ytdApproved = ytdPayments.reduce((s, p) => s + p.approved_amount, 0);

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Year-to-Date Summary (${currentYear})`, 14, 32);
  doc.setFontSize(10);
  doc.text(`Total Entries: ${ytdTotal}`, 14, 40);
  doc.text(`Total Completed: ${ytdCompleted}`, 100, 40);
  doc.text(`Total Approved Amount: Rs ${ytdApproved.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 190, 40);

  // --- Selected Week Summary ---
  let yPos = 50;
  if (dateRange.from) {
    const weekLabel = dateRange.to
      ? `${format(dateRange.from, "dd MMM yyyy")} – ${format(dateRange.to, "dd MMM yyyy")}`
      : format(dateRange.from, "dd MMM yyyy");

    const weekNewEntries = filteredPayments.length;
    const weekCompleted = filteredPayments.filter((p) => p.status === "Completed").length;

    doc.setFontSize(12);
    doc.text(`Selected Period: ${weekLabel}`, 14, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.text(`New Entries: ${weekNewEntries}`, 14, yPos);
    doc.text(`Completed in Period: ${weekCompleted}`, 100, yPos);
    yPos += 10;
  }

  // --- In Progress entries ---
  const inProgress = filteredPayments.filter((p) => p.status === "In Progress");
  const challenges = filteredPayments.filter((p) => p.status === "Challenge");
  const completed = filteredPayments.filter((p) => p.status === "Completed");

  const headStyles = { fillColor: [30, 64, 120] as [number, number, number], fontSize: 8 };
  const bodyStyles = { fontSize: 8 };

  const sectionColumns = [
    "Invoice Date", "Company", "Vendor", "Code", "Requested", "Approved", "Deducted", "PayDD Case ID", "Remarks"
  ];
  const sectionRow = (p: Payment) => [
    p.invoice_date ? format(new Date(p.invoice_date), "dd/MM/yyyy") : "",
    p.company,
    p.vendor_name || "",
    p.vendor_code || "",
    p.requested_amount.toLocaleString(undefined, { minimumFractionDigits: 2 }),
    p.approved_amount.toLocaleString(undefined, { minimumFractionDigits: 2 }),
    (p.deducted_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 }),
    p.po_number || "",
    p.remarks || "",
  ];

  // In Progress section
  if (inProgress.length > 0) {
    doc.setFontSize(11);
    doc.setTextColor(180, 130, 0);
    doc.text(`In Progress (${inProgress.length})`, 14, yPos);
    yPos += 2;
    autoTable(doc, {
      head: [sectionColumns],
      body: inProgress.map(sectionRow),
      startY: yPos,
      styles: bodyStyles,
      headStyles: { ...headStyles, fillColor: [180, 130, 0] },
    });
    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Challenge section
  if (challenges.length > 0) {
    doc.setFontSize(11);
    doc.setTextColor(200, 50, 50);
    doc.text(`Challenges (${challenges.length})`, 14, yPos);
    yPos += 2;
    autoTable(doc, {
      head: [sectionColumns],
      body: challenges.map(sectionRow),
      startY: yPos,
      styles: bodyStyles,
      headStyles: { ...headStyles, fillColor: [200, 50, 50] },
    });
    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Completed section
  if (completed.length > 0) {
    const completedColumns = [...sectionColumns.slice(0, -1), "Cheque #", "Remarks"];
    const completedRow = (p: Payment) => [
      p.invoice_date ? format(new Date(p.invoice_date), "dd/MM/yyyy") : "",
      p.company,
      p.vendor_name || "",
      p.vendor_code || "",
      p.requested_amount.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      p.approved_amount.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      (p.deducted_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 }),
      p.po_number || "",
      p.cheque_number || "",
      p.remarks || "",
    ];

    doc.setFontSize(11);
    doc.setTextColor(40, 140, 80);
    doc.text(`Completed (${completed.length})`, 14, yPos);
    yPos += 2;
    autoTable(doc, {
      head: [completedColumns],
      body: completed.map(completedRow),
      startY: yPos,
      styles: bodyStyles,
      headStyles: { ...headStyles, fillColor: [40, 140, 80] },
    });
  }

  doc.save(`${filename}.pdf`);
}
