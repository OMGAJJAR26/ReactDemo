import React from "react";
import { useData } from "../../context/DataContext";

import Visa from "../../assets/payment/Visa.png";
import MasterCard from "../../assets/payment/MasterCard.png";
import PayPal from "../../assets/payment/PayPal.png";
import AmericanExpress from "../../assets/payment/AmericanExpress.webp";
import Discover from "../../assets/payment/discover.png";
import DinersClub from "../../assets/payment/DinersClub.png";
import Cash from "../../assets/payment/Cash.jpg";
import DebitCard from "../../assets/payment/DebitCard.webp";

const PaymentFilterMethod = ({ onClose, onApply, initialSelected = [] }) => {
  const { paymentMethods } = useData();
  const [selectedPaymentMethods, setSelectedPaymentMethods] =
    React.useState(initialSelected);

  const getPaymentLogo = (method) => {
    if (!method) return null;
    const normalized = method.toLowerCase();
    if (normalized.includes("visa")) return Visa;
    if (normalized.includes("master")) return MasterCard;
    if (normalized.includes("paypal")) return PayPal;
    if (normalized.includes("american")) return AmericanExpress;
    if (normalized.includes("discover")) return Discover;
    if (normalized.includes("diners")) return DinersClub;
    if (normalized.includes("cash")) return Cash;
    if (normalized.includes("debit")) return DebitCard;
    return null;
  };

  const togglePaymentMethod = (paymentMethod) => {
    setSelectedPaymentMethods((prev) =>
      prev.includes(paymentMethod)
        ? prev.filter((p) => p !== paymentMethod)
        : [...prev, paymentMethod]
    );
  };

  const handleApply = () => {
    const saved = localStorage.getItem("selectedPaymentMethods");
    const prevPaymentMethods = saved ? JSON.parse(saved) : [];
    const merged = Array.from(
      new Set([...prevPaymentMethods, ...selectedPaymentMethods])
    );

    localStorage.setItem(
      "selectedPaymentMethods",
      JSON.stringify(selectedPaymentMethods)
    );

    onApply(selectedPaymentMethods);
    onClose();
  };

  const handleClearAll = () => {
    setSelectedPaymentMethods([]);
    localStorage.removeItem("selectedPaymentMethods");
  };

  const normalizeLabel = (method) => {
    const m = (method || "").toString();
    const lower = m.toLowerCase();
    if (lower === "cash" || lower.startsWith("cash *")) return "Cash";
    return method;
  };

  const uniqueMethods = React.useMemo(() => {
    const map = new Map();
    (paymentMethods || []).forEach((m) => {
      const label = normalizeLabel(m);
      if (!map.has(label)) map.set(label, label);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [paymentMethods]);

  const handleSelectAll = () => {
    setSelectedPaymentMethods(uniqueMethods);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
      <div
        className="bg-white rounded-lg shadow-lg p-6"
        style={{ width: "30rem" }}
      >
        <h2 className="text-lg font-semibold mb-4">Select Payment Methods</h2>
        <div className="max-h-48 overflow-y-auto">
          {uniqueMethods.map((paymentMethod) => (
              <label
                key={paymentMethod}
                className="flex items-center space-x-2 mb-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedPaymentMethods.includes(paymentMethod)}
                  onChange={() => togglePaymentMethod(paymentMethod)}
                  style={{ width: "auto" }}
                />
                {getPaymentLogo(paymentMethod) && (
                  <img
                    src={getPaymentLogo(paymentMethod)}
                    alt={paymentMethod}
                    className="w-6 h-6 object-contain bg-transparent"
                  />
                )}
                <span>{paymentMethod}</span>
              </label>
            ))}
        </div>

        <div className="mt-4 grid grid-cols-[repeat(2,1fr)] gap-2.5">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 m-0"
          >
            Cancel
          </button>

          <button
            onClick={handleApply}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 m-0"
          >
            Apply
          </button>

          <button
            onClick={handleSelectAll}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 m-0"
          >
            Select All
          </button>

          <button
            onClick={handleClearAll}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 m-0"
          >
            Clear All
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentFilterMethod;
