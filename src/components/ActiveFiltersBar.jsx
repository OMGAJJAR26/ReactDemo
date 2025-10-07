import React from "react";
import { useCurrency } from "../context/CurrencyContext";
import { X } from "lucide-react";

const STORAGE_KEYS = {
  price: "selectedPriceFilter",
  date: "selectedDateRange",
  merchant: "selectedMerchants",
  expenseCategory: "selectedExpenseCategory",
  receiptCategory: "selectedReceiptCategories",
  paymentMethod: "selectedPaymentMethods",
  sortOrder: "sortOrder",
  sortDate: "sortDate",
  sortAmount: "sortAmount",
  taxTypes: "selectedTaxAndTipsTypes",
};

const ActiveFiltersBar = ({
  selectedPriceFilter,
  selectedDateRange,
  selectedMerchants = [],
  selectedExpenseCategory = [],
  selectedReceiptCategories = [],
  selectedPaymentMethods = [],
  selectedTaxAndTipsTypes = [],
  onRemoveFilter,
  onClearAll,
  sortOrder,
  sortDate,
  sortAmount,
  filteredReceipts = [],
}) => {
  const { formatCurrency } = useCurrency();
  const filters = [];

  if (selectedPriceFilter) {
    const label =
      selectedPriceFilter.type === "range"
        ? `Total : ${formatCurrency(selectedPriceFilter.min)} - ${formatCurrency(selectedPriceFilter.max)}`
        : `Total : ${formatCurrency(selectedPriceFilter.value)}`;
    filters.push({ label, key: "price" });
  }

  if (selectedDateRange) {
    filters.push({
      label: `Date : ${selectedDateRange.startDate.toLocaleDateString()} - ${selectedDateRange.endDate.toLocaleDateString()}`,
      key: "date",
    });
  }

  if (selectedMerchants.length > 0) {
    filters.push({
      label: `Merchant : ${selectedMerchants.join(", ")}`,
      key: "merchant",
    });
  }

  if (selectedExpenseCategory.length > 0) {
    filters.push({
      label: `Expense Category : ${selectedExpenseCategory.join(", ")}`,
      key: "expenseCategory",
    });
  }

  if (selectedReceiptCategories.length > 0) {
    filters.push({
      label: `Receipt Type : ${selectedReceiptCategories.map((v) => (v === "0" ? "Personal" : "Business")).join(", ")}`,
      key: "receiptCategory",
    });
  }

  if (selectedPaymentMethods.length > 0) {
    filters.push({
      label: `Payment Method : ${selectedPaymentMethods.join(", ")}`,
      key: "paymentMethod",
    });
  }

  if (sortOrder) {
    filters.push({ label: `Sort Order : ${sortOrder}`, key: "sortOrder" });
  }
  if (sortDate) {
    filters.push({ label: `Sort By Date : ${sortDate}`, key: "sortDate" });
  }
  if (sortAmount) {
    filters.push({ label: `Sort By Amount : ${sortAmount}`, key: "sortAmount" });
  }

  if (selectedTaxAndTipsTypes.length > 0) {
    filters.push({
      label: `Tax Types : ${selectedTaxAndTipsTypes.join(", ")}`,
      key: "taxTypes",
    });
  }

  if (filters.length === 0) return null;

  const handleRemove = (key) => {
    const storageKey = STORAGE_KEYS[key];
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {}
    }
    onRemoveFilter(key);
  };

  const handleClearAll = () => {
    try {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    } catch {}
    onClearAll();
  };

  return (
    <div className="flex items-center px-6 py-2 bg-gray-100 border-b gap-3 flex-nowrap overflow-x-auto rounded-3xl mt-4">
      {filters.map((filter) => (
        <span
          key={filter.key}
          className="flex items-center font-mono text-gray-800 bg-white border-gray-300 px-3 py-1 rounded-xl whitespace-nowrap"
        >
          {filter.label}
          <button
            onClick={() => handleRemove(filter.key)}
            className="ml-2 text-gray-500 hover:text-red-600 m-0"
            aria-label={`Remove ${filter.key}`}
            title="Remove"
          >
            X
            <X size={14} />
          </button>
        </span>
      ))}
      <button
        onClick={handleClearAll}
        className="ml-auto text-red-500 hover:underline font-mono w-auto"
      >
        Clear All
      </button>
    </div>
  );
};

export default ActiveFiltersBar;
