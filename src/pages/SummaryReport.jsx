import React from "react";
import html2pdf from "html2pdf.js";

const iconSVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="16" viewBox="0 0 14 16">
    <rect x="2" y="2" width="10" height="12" rx="2" fill="#fff" stroke="#1a73e8" stroke-width="1.5"/>
    <rect x="5" y="5" width="4" height="6" rx="1" fill="#1a73e8" />
  </svg>
`;

const SummaryReport = ({ receipts }) => {
  const generateSummaryPDF = () => {
    const container = document.createElement("div");

    // Sort receipts by year descending
    const sortedReceipts = [...receipts].sort((a, b) => {
      const yearA = a.product_date
        ? new Date(Number(a.product_date) * 1000).getFullYear()
        : 0;
      const yearB = b.product_date
        ? new Date(Number(b.product_date) * 1000).getFullYear()
        : 0;
      return yearB - yearA;
    });

    // Find oldest and latest date for header
    const timestamps = sortedReceipts
      .map((r) => (r.product_date ? Number(r.product_date) * 1000 : null))
      .filter(Boolean)
      .sort((a, b) => a - b);

    const oldestDateStr = timestamps.length
      ? new Date(timestamps[0]).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      : "N/A";
    const latestDateStr = timestamps.length
      ? new Date(timestamps[timestamps.length - 1]).toLocaleDateString(
          "en-US",
          { month: "long", year: "numeric" }
        )
      : "N/A";

    const totalSum = sortedReceipts.reduce(
      (sum, r) => sum + (Number(r.purchasePrice) || 0),
      0
    );

    // Table header
    let html = `
      <div style="font-family: Arial,sans-serif; padding: 20px;">
        <div style="font-weight: bold; margin-bottom: 10px; font-size: 14px;">
          Date Range: ${oldestDateStr} to ${latestDateStr}
        </div>
        <table border="1" cellspacing="0" cellpadding="6" style="width: 100%; border-collapse:collapse; font-size:12px;">
          <thead style="background: #f1f1f1; font-weight: bold;">
            <tr>
              <th style="text-align:left; font-size:13px; min-width:40px;">#</th>
              <th style="text-align:left; font-size:13px; min-width:76px;">Date</th>
              <th style="text-align:left; font-size:13px;">Merchant</th>
              <th style="text-align:left; font-size:13px;">Category</th>
              <th style="text-align:left; font-size:13px;">Payment Method</th>
              <th style="text-align:right; font-size:13px;">TOTAL</th>
              <th style="text-align:center; font-size:13px;">View</th>
            </tr>
          </thead>
          <tbody>
    `;

    sortedReceipts.forEach((r, idx) => {
      const dateStr = r.product_date
        ? new Date(Number(r.product_date) * 1000).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : "—";
      const background = idx % 2 === 0 ? "#ffffff" : "#f4f6fa";
      const imageUrl =
        r.emailAttachment && r.emailAttachment.trim() !== ""
          ? r.emailAttachment
          : null;

      html += `
        <tr style="background: ${background};">
          <td style="text-align:left; font-family:monospace;">${String(
            idx + 1
          ).padStart(4, "0")}</td>
          <td style="text-align:left;">${dateStr}</td>
          <td style="text-align:left;">${r.storeName || "Untitled"}</td>
          <td style="text-align:left;">${r.expense_type || "—"}</td>
          <td style="text-align:left;">${r.paymentType || "—"}</td>
          <td style="text-align:right;">₹${Number(
            r.purchasePrice || 0
          ).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}</td>
          <td style="text-align:center;">
          ${
            imageUrl
              ? `<a href="${imageUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block; width:18px; height:18px;">${iconSVG}</a>`
              : `<span style="display:inline-block; width:18px; height:18px; opacity:0.3;">${iconSVG}</span>`
          }
          </td>
        </tr>
      `;
    });

    // Total row
    html += `
        <tr style="background: #f1f1f1; font-weight: bold;">
          <td colspan="5" style="text-align: right; font-size:13px;">TOTAL</td>
          <td style="text-align: right; font-size:13px;">₹${totalSum.toLocaleString(
            undefined,
            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
          )}</td>
          <td></td>
        </tr>
      </tbody>
    </table>
    </div>`;

    container.innerHTML = html;

    html2pdf()
      .from(container)
      .set({
        margin: 10,
        filename: `${Date.now()}-summary-report.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        enableLinks: true,
      })
      .save();
  };

  return (
    <button
      onClick={generateSummaryPDF}
      className="block w-full text-left px-4 py-2 hover:bg-gray-100"
    >
      Summary Report
    </button>
  );
};

export default SummaryReport;
