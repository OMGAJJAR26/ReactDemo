// src/components/PdfDownload.js
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useCurrency } from "../context/CurrencyContext";

export default function PdfDownload({ receipts, groupByCategory = false }) {
  const { formatCurrency } = useCurrency?.() || { formatCurrency: (x) => x };
  if (!receipts || receipts.length === 0) {
    alert("No data available for PDF");
    return;
  }

  const doc = new jsPDF();

  const tableColumn = [
    "Date",
    "Merchant",
    "Category",
    "Payment Method",
    "Subtotal",
    "Total",
  ];

  if (groupByCategory) {
    // 🔹 Group receipts by category
    const grouped = receipts.reduce((acc, r) => {
      const cat = r.expense_type || "Uncategorized";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(r);
      return acc;
    }, {});

    // 🔹 Create one table per category
    Object.keys(grouped).forEach((category, index) => {
      if (index !== 0) doc.addPage(); // new page per category (or remove if you want on same page)

      doc.text(`Category: ${category}`, 14, 15);

      const tableRows = grouped[category].map((receipt) => [
        receipt.purchaseDate || "-",
        receipt.storeName || "-",
        receipt.expense_type || "-",
        receipt.paymentType || "-",
        receipt.subtotal !== undefined && !isNaN(receipt.subtotal)
          ? String(formatCurrency(receipt.subtotal))
          : formatCurrency(0),
        receipt.purchasePrice !== undefined && !isNaN(receipt.purchasePrice)
          ? String(formatCurrency(receipt.purchasePrice))
          : formatCurrency(0),
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 25,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [41, 128, 185] },
      });
    });
  } else {
    // 🔹 Normal single table
    doc.text("Customized Report", 14, 15);

    const tableRows = receipts.map((receipt) => [
      receipt.purchaseDate || "-",
      receipt.storeName || "-",
      receipt.expense_type || "-",
      receipt.paymentType || "-",
      receipt.subtotal !== undefined && !isNaN(receipt.subtotal)
        ? String(formatCurrency(receipt.subtotal))
        : formatCurrency(0),
      receipt.purchasePrice !== undefined && !isNaN(receipt.purchasePrice)
        ? String(formatCurrency(receipt.purchasePrice))
        : formatCurrency(0),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185] },
    });
  }

  doc.save("report.pdf");
}
