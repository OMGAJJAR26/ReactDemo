import React, { useEffect, useRef } from "react";
import { useCurrency } from "../context/CurrencyContext";

const PDFPreview = ({ receipt, onClose }) => {
  const hasRendered = useRef(false);
  const { formatCurrency } = useCurrency();

  useEffect(() => {
    if (!receipt || hasRendered.current) return;
    hasRendered.current = true;

    const formatDate = (timestamp) => {
      if (!timestamp) return "";
      const date = new Date(Number(timestamp) * 1000);
      return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    };

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt PDF</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #404040;
              margin: 0;
              padding: 20px;
              background: white;
            }
            .container {
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .merchant {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .expense-type {
              font-size: 18px;
              margin-bottom: 20px;
            }
            .section {
              margin-bottom: 25px;
              border: 1px solid #e0e0e0;
              border-radius: 4px;
              overflow: hidden;
            }
            .section-title {
              background-color: #F2F2F2;
              padding: 10px 15px;
              font-weight: bold;
              font-size: 18px;
              border-bottom: 1px solid #e0e0e0;
            }
            .row {
              display: flex;
              padding: 12px 15px;
              border-bottom: 1px solid #f0f0f0;
            }
            .row:last-child {
              border-bottom: none;
            }
            .label {
              width: 200px;
              font-weight: bold;
            }
            .value {
              flex: 1;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 15px;
            }
            .page-number {
              text-align: center;
              margin-top: 40px;
              font-size: 14px;
            }
            .receipt-image-page {
              page-break-before: always;
              padding-top: 40px;
            }
            .receipt-image-container {
              text-align: center;
              margin: 20px 0;
            }
            .receipt-image {
              max-width: 100%;
              max-height: 600px;
              border: 1px solid #ddd;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Page 1 -->
            <div class="header">
              <div class="merchant">${receipt.storeName || "MERCHANT NAME"}</div>
              <div class="expense-type">${receipt.expense_type || "Business"}</div>
            </div>

            <!-- Receipt Information -->
            <div class="section">
              <div class="section-title">RECEIPT INFORMATION</div>
              <div class="row">
                <div class="label">Date</div>
                <div class="value">${formatDate(receipt.product_date) || "March 10, 2025"}</div>
              </div>
              <div class="row">
                <div class="label">Merchant</div>
                <div class="value"> ${receipt.storeName || "Walmart"}</div>
              </div>
              <div class="row">
                <div class="label">Category</div>
                <div class="value">${receipt.receipt_category || "Groceries"}</div>
              </div>
              <div class="row">
                <div class="label">Payment</div>
                <div class="value">${receipt.paymentType || "Mastercard Bank of America *9090"}</div>
              </div>
            </div>

            <!-- Receipt Totals -->
            <div class="section">
              <div class="section-title">RECEIPT TOTALS</div>
              <div class="total-row">
                <span>Subtotal</span>
                <span>${formatCurrency(receipt.subtotal || "100000.00")}</span>
              </div>
              ${receipt.gst ? `
              <div class="total-row">
                <span>GST (5%)</span>
                <span>${formatCurrency(receipt.gst)}</span>
              </div>
              ` : ""}
              ${receipt.pst ? `
              <div class="total-row">
                <span>PST (8%)</span>
                <span>${formatCurrency(receipt.pst)}</span>
              </div>
              ` : ""}
              ${receipt.tip ? `
              <div class="total-row">
                <span>TIP (10%)</span>
                <span>${formatCurrency(receipt.tip)}</span>
              </div>
              ` : ""}
              <div class="total-row" style="font-weight: bold; border-top: 1px solid #e0e0e0; margin-top: 5px; padding-top: 10px;">
                <span>TOTAL</span>
                <span>${formatCurrency(receipt.total || "123000.00")}</span>
              </div>
            </div>

            <!-- More Information -->
            <div class="section">
              <div class="section-title">MORE INFORMATION</div>
              <div class="row">
                <div class="label">Describe Purchase</div>
                <div class="value">${receipt.description || "KitchenAid Stainless Steel Refrigerator"}</div>
              </div>
              <div class="row">
                <div class="label">Notes</div>
                <div class="value">${receipt.notes || "Model No. KRSC703HPS-555890 Silver color with green stripe<br>3 year warranty"}</div>
              </div>
            </div>

            <!-- Linked to Inventory -->
            <div class="section">
              <div class="row">
                <div class="label">LINKED TO INVENTORY</div>
                <div class="value">${receipt.isLinkedToInventory ? "Yes" : "No"}</div>
              </div>
            </div>

            <div class="page-number">Page 1</div>

            <!-- Page 2 - Receipt Image -->
            ${receipt.emailAttachment ? `
              <div class="receipt-image-page">
                <div class="section">
                  <div class="section-title">RECEIPT IMAGE</div>
                  <div class="receipt-image-container">
                    <img src="${receipt.emailAttachment}" class="receipt-image" alt="Receipt" />
                  </div>
                </div>
                <div class="page-number">Page 2</div>
              </div>
            ` : ""}
          </div>
        </body>
      </html>
    `;

    const newTab = window.open("_blank");
    console.log('opened');
    
    newTab.document.write(htmlContent);
    newTab.document.close();
    onClose();
  }, [receipt, onClose]);

  return null;
};

export default PDFPreview;