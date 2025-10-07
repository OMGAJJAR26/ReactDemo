import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import "../App.css";
import Visa from "../assets/payment/Visa.png";
import MasterCard from "../assets/payment/MasterCard.png";
import PayPal from "../assets/payment/PayPal.png";
import AmericanExpress from "../assets/payment/AmericanExpress.webp";
import Discover from "../assets/payment/discover.png";
import DinersClub from "../assets/payment/DinersClub.png";
import Cash from "../assets/payment/Cash.jpg";
import DebitCard from "../assets/payment/DebitCard.webp";
import { motion, AnimatePresence } from "framer-motion";
import shareIcon from "../assets/icons/Share_Blue.png";
import PDFPreview from "../components/PDFPreview";
import { useData } from "../context/DataContext";
import { useCurrency } from "../context/CurrencyContext";

const ReceiptDetail = ({ receipt, onClose }) => {
  const [selectedReceipt, setSelectedReceipt] = useState(receipt || null);
  const [sortedReceipts, setSortedReceipts] = useState([]);
  const [startX, setStartX] = useState(null);
  const [direction, setDirection] = useState(0);
  const [shareMenu, setShareMenu] = useState(false);
  const containerRef = useRef(null);
  const dropdownRef = useRef();
  const [showPDFPreview, setShowPDFPreview] = useState(false);
  const [pdfKey, setPdfKey] = useState(0);

  // Get data from context
  const { receipts } = useData();
  const { formatCurrency } = useCurrency();

  useEffect(() => {
    if (receipts && receipts.length > 0) {
      const sorted = [...receipts].sort(
        (a, b) => new Date(a.product_date) - new Date(b.product_date)
      );
      setSortedReceipts(sorted);
      const initialIndex = sorted.findIndex((r) => r.id === receipt?.id);
      if (initialIndex !== -1) {
        setSelectedReceipt(sorted[initialIndex]);
      }
    }
  }, [receipts, receipt]);

  if (!selectedReceipt) return null;

  const currentIndex = sortedReceipts.findIndex(
    (r) => r.id === selectedReceipt.id
  );

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setSelectedReceipt(sortedReceipts[currentIndex - 1]);
    }
  };

  const goToNext = () => {
    if (currentIndex < sortedReceipts.length - 1) {
      setDirection(1);
      setSelectedReceipt(sortedReceipts[currentIndex + 1]);
    }
  };

  const handleSwipe = (endX) => {
    if (startX === null) return;
    const diff = startX - endX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setDirection(1); // swipe left → next
        goToNext();
      } else {
        setDirection(-1); // swipe right → previous
        goToPrevious();
      }
    }
    setStartX(null);
  };

  const r = selectedReceipt;

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const inputClass =
    "w-full border border-blue-400 text-sm px-2 py-1 rounded-md bg-white text-gray-800";

  const logoMap = {
    visa: Visa,
    mastercard: MasterCard,
    paypal: PayPal,
    americanexpress: AmericanExpress,
    discover: Discover,
    dinersclub: DinersClub,
    cash: Cash,
    debitcard: DebitCard,
  };

  const getPaymentLogo = (type) => {
    if (!type) return null;
    const key = type.split("*")[0].replace(/\s+/g, "").toLowerCase();
    return logoMap[key] || null;
  };

  console.log(showPDFPreview);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShareMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 backdrop-blur-sm">
        <div
          ref={containerRef}
          onMouseDown={(e) => setStartX(e.clientX)}
          onMouseUp={(e) => handleSwipe(e.clientX)}
          onTouchStart={(e) => setStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => handleSwipe(e.changedTouches[0].clientX)}
          className="relative w-full h-full overflow-auto p-6 text-center"
        >
          <div
            className="relative inline-block"
            style={{ padding: "0 65px", maxWidth: "1000px", width: "100%" }}
          >
            {/* Fixed Prev Button */}
            {currentIndex > 0 && (
              <div className="absolute top-1/2 left-0 transform -translate-y-1/2 z-50">
                <button
                  onClick={goToPrevious}
                  className="text-blue-600 font-extrabold hover:underline"
                >
                  ← Prev
                </button>
              </div>
            )}

            {/* Fixed Next Button */}
            {currentIndex < sortedReceipts.length - 1 && (
              <div className="absolute top-1/2 right-0 transform -translate-y-1/2 z-50">
                <button
                  onClick={goToNext}
                  className="text-blue-600 font-extrabold hover:underline"
                >
                  Next →
                </button>
              </div>
            )}
            <div
              className="bg-white rounded-xl shadow-xl w-full max-h-[90vh] overflow-y-auto border static inline-block"
              style={{ overflowX: "hidden" }}
            >
              {/* Header */}
              <div className="flex justify-center items-center border-b px-6 py-4 top-0 bg-white z-10 sticky">
                <img
                  src={shareIcon}
                  alt="Share"
                  className="absolute top-5 right-5 w-8 h-7 cursor-pointer"
                  onClick={() => setShareMenu((prev) => !prev)}
                />
                {shareMenu && (
                  <div
                    ref={dropdownRef}
                    className="absolute top-12 right-4 bg-white shadow-md border rounded px-4 z-50"
                  >
                    <button
                      className="text-sm text-gray-800 hover:text-black"
                      onClick={() => {
                        setShareMenu(false);
                        setPdfKey((prev) => prev + 1);
                        setShowPDFPreview(true);
                      }}
                    >
                      Save as PDF
                    </button>
                  </div>
                )}

                {/* {showPDFPreview && (
                  <PDFPreview
                    key={pdfKey}
                    receipt={selectedReceipt}
                    onClose={() => setShowPDFPreview(false)}
                  />
                )} */}
                <h2 className="text-xl font-bold">Receipt Details</h2>
                <button
                  onClick={onClose}
                  className="text-gray-500 hover:text-black absolute top-3 right-3 z-50 close-btn"
                  style={{ left: "24px" }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Animated Receipt Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedReceipt?.id}
                  initial={{ x: direction === 1 ? 200 : -200, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: direction === 1 ? -300 : 300, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  {/* Content */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 text-sm text-gray-800">
                    {/* LEFT COLUMN */}
                    <div>
                      <h3 className="font-bold mb-4 text-gray-900 text-left">
                        RECEIPT INFORMATION
                      </h3>

                      <div className="mb-4 text-align-left">
                        <label className="font-bold">Expense Type</label>
                        <input
                          readOnly
                          className={inputClass}
                          value={
                            String(r.receipt_category) === "0"
                              ? "Personal"
                              : "Business"
                          }
                        />
                      </div>

                      <div className="mb-4 text-align-left">
                        <label className="font-bold">Date</label>
                        <input
                          readOnly
                          className={inputClass}
                          value={formatDate(r.product_date)}
                        />
                      </div>

                      <div className="mb-4 text-align-left">
                        <label className="font-bold">Merchant</label>
                        <div className="relative w-full">
                          {r.store_image && (
                            <img
                              src={r.store_image}
                              alt="Merchant"
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded"
                            />
                          )}
                          <input
                            readOnly
                            className={`${inputClass} ${
                              r.store_image ? "pl-8" : ""
                            }`}
                            value={r.storeName || ""}
                          />
                        </div>
                      </div>

                      <div className="mb-4 text-align-left">
                        <label className="font-bold">Expense Category</label>
                        <input
                          readOnly
                          className={inputClass}
                          value={r.expense_type || "-"}
                        />
                      </div>

                      <div className="mb-4 text-align-left">
                        <label className="font-bold">Payment Method</label>
                        <div className="relative w-full">
                          {getPaymentLogo(r.paymentType) && (
                            <img
                              src={getPaymentLogo(r.paymentType)}
                              alt={r.paymentType}
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded"
                            />
                          )}
                          <input
                            readOnly
                            className={`${inputClass} ${
                              getPaymentLogo(r.paymentType) ? "pl-8" : ""
                            }`}
                            value={r.paymentType || "-"}
                          />
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div>
                      <h3 className="font-bold mb-4 text-gray-900 text-left">
                        RECEIPT TOTALS
                      </h3>

                      {/* Subtotal */}
                      <div className="mb-4 text-align-left">
                        <label className="font-bold">Subtotal</label>
                        <input
                          readOnly
                          className={inputClass}
                          value={formatCurrency(r.subtotal || r.purchasePrice || 0)}
                        />
                      </div>
                      {/* Taxes + Tip */}
                      {Array.isArray(r.receipt_tax_values) &&
                      r.receipt_tax_values.length > 0 ? (
                        (() => {
                          // Separate taxes and tips
                          const taxes = r.receipt_tax_values.filter(
                            (t) =>
                              !(t.tax_name || "").toLowerCase().includes("tip")
                          );
                          const tipTax = r.receipt_tax_values.find((t) =>
                            (t.tax_name || "").toLowerCase().includes("tip")
                          );

                          return (
                            <>
                              {/* Tax Type #1 */}
                              <div className="mb-4 text-align-left">
                                <label className="font-bold">
                                  {taxes[0]?.tax_name || "Tax Type #1"} (
                                  {taxes[0]?.tax_rate !== undefined
                                    ? Number(taxes[0].tax_rate).toFixed(2)
                                    : "0.00"}
                                  %)
                                </label>

                                <input
                                  readOnly
                                  className={inputClass}
                                  value={
                                    taxes[0]
                                      ? formatCurrency(taxes[0].tax_amount || 0)
                                      : "-"
                                  }
                                />
                              </div>

                              {/* Tax Type #2 */}
                              <div className="mb-4 text-align-left">
                                <label className="font-bold">
                                  {taxes[1]?.tax_name || "Tax Type #2"} (
                                  {taxes[1]?.tax_rate !== undefined
                                    ? Number(taxes[1].tax_rate).toFixed(2)
                                    : "0.00"}
                                  %)
                                </label>

                                <input
                                  readOnly
                                  className={inputClass}
                                  value={
                                    taxes[1]
                                      ? formatCurrency(taxes[1].tax_amount || 0)
                                      : "-"
                                  }
                                />
                              </div>

                              {/* TIP */}
                              <div className="mb-4 text-align-left">
                                {(() => {
                                  if (tipTax) {
                                    const subtotal = Number(
                                      r.subtotal || r.purchasePrice || 0
                                    );
                                    const tax1 = Number(
                                      taxes[0]?.tax_amount || 0
                                    );
                                    const tax2 = Number(
                                      taxes[1]?.tax_amount || 0
                                    );
                                    const tipAmount = Number(
                                      tipTax.tax_amount || 0
                                    );

                                    // Total includes subtotal + taxes + tip
                                    const total =
                                      subtotal + tax1 + tax2 + tipAmount;

                                    // Calculate percentage (avoid divide by 0)
                                    const tipPercent =
                                      total > 0
                                        ? Math.round((tipAmount / total) * 100)
                                        : 0;

                                    return (
                                      <>
                                        <label className="font-bold">
                                          Tips ({tipPercent}%)
                                        </label>
                                        <input
                                          readOnly
                                          className={inputClass}
                                          value={formatCurrency(tipAmount)}
                                        />
                                      </>
                                    );
                                  } else {
                                    return (
                                      <>
                                        <label className="font-bold">Tips</label>
                                        <input
                                          readOnly
                                          className={inputClass}
                                          value="-"
                                        />
                                      </>
                                    );
                                  }
                                })()}
                              </div>
                            </>
                          );
                        })()
                      ) : (
                        // If no taxes at all, still show 3 rows with "-"
                        <>
                          <div className="mb-4 text-align-left">
                            <label className="font-bold">
                              Tax Type #1 (0%)
                            </label>
                            <input readOnly className={inputClass} value="-" />
                          </div>
                          <div className="mb-4 text-align-left">
                            <label className="font-bold">
                              Tax Type #2 (0%)
                            </label>
                            <input readOnly className={inputClass} value="-" />
                          </div>
                          <div className="mb-4 text-align-left">
                            <label className="font-bold">Tips</label>
                            <input readOnly className={inputClass} value="-" />
                          </div>
                        </>
                      )}

                      {/* Total */}
                      <div className="mb-4 text-align-left">
                        <label className="font-bold">TOTAL</label>
                        <input
                          readOnly
                          className={inputClass}
                          value={formatCurrency(r.total || r.purchasePrice || 0)}
                        />
                      </div>
                    </div>
                  </div>

                  <h2 className="font-semibold mb-2 text-gray-900 text-align-left px-6 ">
                    MORE INFORMATION
                  </h2>

                  {/* Description & Notes */}
                  <div className="px-6 pb-4 text-align-left mb-4">
                    <h3 className="font-semibold mb-2 text-gray-900">
                      Describe Purchase
                    </h3>
                    <textarea
                      readOnly
                      className="w-full border border-blue-400 rounded-md p-2 mb-2 text-sm"
                      value={r.product_name || ""}
                      placeholder="No description provided"
                    />
                    <h3 className="font-semibold mb-2 text-gray-900">Notes</h3>
                    <textarea
                      readOnly
                      className="w-full border border-blue-400 rounded-md p-2 mb-2 text-sm"
                      value={r.notes || ""}
                      placeholder="No notes provided"
                    />
                  </div>

                  {/* Receipt Images */}
                  <div className="px-6 pb-6 text-align-left">
                    <h3 className="font-semibold mb-2 text-gray-900">
                      RECEIPT IMAGES
                    </h3>
                    <div className="border border-dashed border-blue-400 rounded-lg p-3 flex gap-4">
                      {r.emailAttachment && r.emailAttachment !== "null" ? (
                        <img
                          src={r.emailAttachment}
                          alt="Receipt"
                          className="w-24 h-auto rounded cursor-pointer"
                          onClick={() =>
                            window.open(r.emailAttachment, "_blank")
                          }
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.parentNode.innerHTML =
                              '<p class="text-sm text-gray-500">No receipt image uploaded</p>';
                          }}
                        />
                      ) : (
                        <p className="text-sm text-gray-500">
                          No image available
                        </p>
                      )}
                    </div>

                    <p className="text-sm font-semibold mt-2 text-green-600">
                      {r.isLinkedToInventory
                        ? "Linked to Inventory"
                        : "Not linked to Inventory"}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {showPDFPreview && (
        <PDFPreview
          receipt={selectedReceipt}
          onClose={() => setShowPDFPreview(false)}
        />
      )}
    </>
  );
};

export default ReceiptDetail;
