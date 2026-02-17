import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { SummaryData, StatusDistribution, VolumeOverTime } from "./analyticsTypes";

/**
 * Capture a DOM element as a PNG data-URL using html2canvas-like approach.
 * We use the built-in canvas rendering workaround by drawing SVGs onto a canvas.
 *
 * For simplicity and robustness we serialise each chart's SVG to a canvas.
 */
async function svgToDataUrl(svgElement: SVGSVGElement, width: number, height: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width * 2;   // retina
      canvas.height = height * 2;
      const ctx = canvas.getContext("2d")!;
      ctx.scale(2, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export async function exportAnalyticsPdf(
  summary: SummaryData,
  statusDist: StatusDistribution[],
  volumeData: VolumeOverTime[],
  dashboardRef: HTMLDivElement | null
) {
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();

  // Title
  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.text("Analytics Dashboard", pageW / 2, 15, { align: "center" });

  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");
  pdf.text(`Generated on ${new Date().toLocaleDateString("en-IN")}`, pageW / 2, 22, {
    align: "center",
  });

  // Summary table
  pdf.setFontSize(13);
  pdf.setFont("helvetica", "bold");
  pdf.text("Summary", 14, 32);

  autoTable(pdf, {
    startY: 36,
    head: [
      [
        "Total Requests",
        "Regional Confirmation Pending",
        "Process Pending",
        "Completed",
        "Total Approved Amount",
      ],
    ],
    body: [
      [
        summary.totalRequests.toLocaleString("en-IN"),
        summary.regionalConfirmationPending.toLocaleString("en-IN"),
        summary.processPending.toLocaleString("en-IN"),
        summary.completed.toLocaleString("en-IN"),
        `Rs. ${summary.totalApprovedAmount.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [59, 130, 246], fontSize: 9 },
    bodyStyles: { fontSize: 10, halign: "center" },
    margin: { left: 14, right: 14 },
  });

  // Status distribution table
  const finalY1 = (pdf as any).lastAutoTable?.finalY ?? 60;
  pdf.setFontSize(13);
  pdf.setFont("helvetica", "bold");
  pdf.text("Status Distribution", 14, finalY1 + 10);

  const total = statusDist.reduce((s, d) => s + d.value, 0);
  autoTable(pdf, {
    startY: finalY1 + 14,
    head: [["Status", "Count", "Percentage"]],
    body: statusDist.map((d) => [
      d.name,
      d.value.toLocaleString("en-IN"),
      total > 0 ? `${((d.value / total) * 100).toFixed(1)}%` : "0%",
    ]),
    theme: "grid",
    headStyles: { fillColor: [59, 130, 246], fontSize: 9 },
    bodyStyles: { fontSize: 10 },
    margin: { left: 14, right: 14 },
  });

  // Volume over time table
  const finalY2 = (pdf as any).lastAutoTable?.finalY ?? 100;
  pdf.setFontSize(13);
  pdf.setFont("helvetica", "bold");
  pdf.text("Request Volume Over Time", 14, finalY2 + 10);

  autoTable(pdf, {
    startY: finalY2 + 14,
    head: [["Period", "Request Count"]],
    body: volumeData.map((d) => [d.label, d.count.toLocaleString("en-IN")]),
    theme: "grid",
    headStyles: { fillColor: [59, 130, 246], fontSize: 9 },
    bodyStyles: { fontSize: 10 },
    margin: { left: 14, right: 14 },
  });

  // Try to capture charts as images from the DOM
  if (dashboardRef) {
    const svgs = dashboardRef.querySelectorAll<SVGSVGElement>(
      ".recharts-wrapper svg"
    );

    if (svgs.length > 0) {
      pdf.addPage();
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text("Charts", pageW / 2, 15, { align: "center" });

      let yOffset = 22;
      for (const svg of svgs) {
        try {
          const rect = svg.getBoundingClientRect();
          const dataUrl = await svgToDataUrl(svg, rect.width, rect.height);
          const imgW = pageW - 28;
          const imgH = (rect.height / rect.width) * imgW;

          if (yOffset + imgH > pdf.internal.pageSize.getHeight() - 10) {
            pdf.addPage();
            yOffset = 15;
          }

          pdf.addImage(dataUrl, "PNG", 14, yOffset, imgW, imgH);
          yOffset += imgH + 10;
        } catch {
          // If SVG capture fails, we still have the tables
        }
      }
    }
  }

  pdf.save("analytics-dashboard.pdf");
}
