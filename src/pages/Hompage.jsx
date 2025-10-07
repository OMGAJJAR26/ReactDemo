import { useState, useEffect, useRef } from "react";
import Header from "../components/Header";
import { useCurrency } from "../context/CurrencyContext";
import PropagateLoader from "react-spinners/PropagateLoader";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Search, Filter, SortAsc, X } from "lucide-react";
import ReceiptDetail from "./ReceiptDetail";
import SummaryReport from "./SummaryReport";
import Visa from "../assets/payment/Visa.png";
import MasterCard from "../assets/payment/MasterCard.png";
import PayPal from "../assets/payment/PayPal.png";
import AmericanExpress from "../assets/payment/AmericanExpress.webp";
import Discover from "../assets/payment/discover.png";
import DinersClub from "../assets/payment/DinersClub.png";
import Cash from "../assets/payment/Cash.jpg";
import DebitCard from "../assets/payment/DebitCard.webp";
import Creditdebitcardicon from "../assets/payment/Creditdebitcardicon.jpg";
import TotalFilterModel from "../components/filters/TotalFilterModel";
import DateFilterModal from "../components/filters/DateFilterModal";
import { useData } from "../context/DataContext";
import CustomizedReport from "./CustomizedReport";
import MerchantFilterModal from "../components/filters/MerchantFilterModal";
import ExpenseTypeFilterModel from "../components/filters/ExpenseTypeFilterModel";
import ReceiptCategoryFilterModel from "../components/filters/ReceiptCategoryFilterModel";
import ActiveFiltersBar from "../components/ActiveFiltersBar";
import PaymentFilterMethod from "../components/filters/PaymentFilterMethod";
import TaxTypePopup from "../components/filters/TaxTypePopup";
import TaxtypesAndTipsFilterModel from "../components/filters/Taxtypes&TipsFilterModel";

const logoMap = {
  visa: Visa,
  mastercard: MasterCard,
  paypal: PayPal,
  americanexpress: AmericanExpress,
  discover: Discover,
  dinersclub: DinersClub,
  cash: Cash,
  debitcard: DebitCard,
  other: Creditdebitcardicon,
};

// const getPaymentLogo = (type) => {
//   if (!type) return null;
//   const key = type.split("*")[0].replace(/\s+/g, "").toLowerCase();
//   return logoMap[key] || null;
// };

const toTaxLabel = (t) => {
  const name = t?.tax_name?.toString().trim() || "Unknown";
  const raw = t?.tax_rate != null ? String(t.tax_rate).trim() : "0";
  const rate = raw.endsWith("%") ? raw : `${raw}%`;
  return `${name} | ${rate}`;
};

const HomePage = ({ filteredReceipts: _filteredReceiptsProp }) => {
  const { refreshData, receipts, loading } = useData();
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState(null);
  const [sortDate, setSortDate] = useState(null);
  const [sortAmount, setSortAmount] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [selectedPriceFilter, setSelectedPriceFilter] = useState(null);
  const [showTotalModal, setShowTotalModal] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [showDateModal, setShowDateModal] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState(null);
  const [showCustomizedReport, setShowCustomizedReport] = useState(false);
  const [showTaxPopup, setShowTaxPopup] = useState(false);
  const [selectedTaxTypes, setSelectedTaxTypes] = useState([]);
  const [showMerchantModal, setShowMerchantModal] = useState(false);
  const [selectedMerchants, setSelectedMerchants] = useState([]);
  const [showExpenseTypeModal, setshowExpenseTypeModal] = useState(false);
  const [selectedExpenseCategory, setSelectedExpenseCategory] = useState([]);
  const [showReceiptCategoryModal, setShowReceiptCategoryModal] =
    useState(false);
  const [selectedReceiptCategories, setSelectedReceiptCategories] = useState(
    []
  );
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState([]);
  const [showPaymentMethodModal, setShowPaymentMethodModal] = useState(false);
  const [showTaxTypesModal, setShowTaxTypesModal] = useState(false);
  const [selectedTaxAndTipsTypes, setSelectedTaxAndTipsTypes] = useState([]);

  const customizedReportRef = useRef(null);
  const calledRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("selectedTaxAndTipsTypes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setSelectedTaxAndTipsTypes(parsed);
      } catch {}
    }
  }, []);

  const getPaymentLogo = (r) => {
    const raw = r?.paymentType || "";
    if (!raw) return null;

    const normalized = raw.toLowerCase().replace(/\s+/g, "");

    if (normalized.includes("visa")) return logoMap.visa;
    if (normalized.includes("master")) return logoMap.mastercard;
    if (normalized.includes("paypal")) return logoMap.paypal;
    if (normalized.includes("americanexpress")) return logoMap.americanexpress;
    if (normalized.includes("discover")) return logoMap.discover;
    if (normalized.includes("diners")) return logoMap.dinersclub;
    if (normalized.includes("cash")) return logoMap.cash;
    if (normalized.includes("debit")) return logoMap.debitcard;

    // Starbucks / Gift Card / Others
    if (
      normalized.includes("other") ||
      normalized.includes("starbucks") ||
      normalized.includes("gift")
    ) {
      return logoMap.other;
    }

    return logoMap.other; // fallback
  };

  const getPaymentDisplayName = (r) => {
    let issuer = r?.card_issuer_name?.trim();
    let type = r?.paymentType?.trim();

    if (!issuer) issuer = null; // normalize "" → null
    if (!issuer && !type) return "-";

    // Special case: Cash (normalize "Cash *0" → "Cash")
    if (type?.toLowerCase().includes("cash")) {
      return "Cash";
    }

    // Extract last 4 digits if type contains *
    const last4 = type?.includes("*") ? type.split("*").pop() : "";

    if (issuer) {
      return `${issuer}${last4 ? ` *${last4}` : ""}`;
    }

    if (type) {
      if (last4) {
        // if no issuer, show only *xxxx
        return `*${last4}`;
      }
      return type;
    }

    return "-";
  };

  const handleApplyTaxTypes = (list) => {
    setSelectedTaxAndTipsTypes(list);
  };

  useEffect(() => {
    if (!calledRef.current) {
      calledRef.current = true;
      refreshData();
    }
  }, [refreshData]);

  useEffect(() => {
    const handleClickOutside = () => {
      setActiveMenu(null);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const groupedByYear = (receipts || []).reduce((acc, r) => {
    const year = r.product_date
      ? new Date(Number(r.product_date) * 1000).getFullYear()
      : "Unknown";
    if (!acc[year]) acc[year] = [];
    acc[year].push(r);
    return acc;
  }, {});

  let yearTotals = {};
  Object.keys(groupedByYear).forEach((year) => {
    yearTotals[year] = groupedByYear[year].reduce(
      (sum, r) => sum + (Number(r.purchasePrice) || 0),
      0
    );
  });

  let sortedYears = Object.keys(groupedByYear).sort((a, b) => b - a);

  if (sortDate === "newest") {
    sortedYears = Object.keys(groupedByYear).sort((a, b) => b - a);
  } else if (sortDate === "oldest") {
    sortedYears = Object.keys(groupedByYear).sort((a, b) => a - b);
  } else if (sortAmount === "asc") {
    sortedYears = Object.keys(groupedByYear).sort(
      (a, b) => yearTotals[a] - yearTotals[b]
    );
  } else if (sortAmount === "desc") {
    sortedYears = Object.keys(groupedByYear).sort(
      (a, b) => yearTotals[b] - yearTotals[a]
    );
  } else if (sortOrder === "az") {
    sortedYears = Object.keys(groupedByYear).sort((a, b) => a.localeCompare(b));
  } else if (sortOrder === "za") {
    sortedYears = Object.keys(groupedByYear).sort((a, b) => b.localeCompare(a));
  }

  const getFilteredReceipts = () => {
    const search = (searchTerm || "").toLowerCase().trim();

    const filtered = (receipts || []).filter((r) => {
      const matchesSearch =
        r.storeName?.toLowerCase().includes(search) ||
        r.expense_type?.toLowerCase().includes(search) ||
        r.merchant?.toLowerCase().includes(search) ||
        r.paymentType?.toLowerCase().includes(search) ||
        r.product_name?.toLowerCase().includes(search) ||
        r.notes?.toLowerCase().includes(search) ||
        (r.receipt_category == 0 && "personal".includes(search)) ||
        (r.receipt_category == 1 && "business".includes(search)) ||
        r.purchasePrice?.toString().toLowerCase().includes(search) ||
        new Date(Number(r.product_date) * 1000)
          .toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
          .toLowerCase()
          .includes(search);

      let matchesPrice = true;
      if (selectedPriceFilter) {
        const price = Number(r.purchasePrice);
        if (selectedPriceFilter.type === "greaterThan") {
          matchesPrice = price >= Number(selectedPriceFilter.value || 0);
        } else if (selectedPriceFilter.type === "range") {
          const minV = Number(selectedPriceFilter.min ?? 0);
          const maxV = Number(
            selectedPriceFilter.max == null || selectedPriceFilter.max === ""
              ? Infinity
              : selectedPriceFilter.max
          );
          matchesPrice = price >= minV && price <= maxV;
        }
      }

      let matchesDate = true;
      if (selectedDateRange && r.product_date) {
        const productDate = new Date(Number(r.product_date) * 1000);
        matchesDate =
          productDate >= selectedDateRange.startDate &&
          productDate <= selectedDateRange.endDate;
      }

      let matchesMerchants = true;
      if (selectedMerchants && selectedMerchants.length > 0) {
        const normalizeMerchant = (s = "") =>
          (s || "")
            .toString()
            .trim()
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/\s+/g, " ")
            .toLowerCase();
        const rNorm = normalizeMerchant(r.storeName || r.merchant || "");
        const selectedNorms = selectedMerchants.map(normalizeMerchant);
        matchesMerchants = selectedNorms.includes(rNorm);
      }

      let matchesCategory = true;
      if (selectedExpenseCategory && selectedExpenseCategory.length > 0) {
        matchesCategory = selectedExpenseCategory.includes(r.expense_type);
      }

      let matchesReceiptCategory = true;
      if (selectedReceiptCategories && selectedReceiptCategories.length > 0) {
        const receiptCat = String(r.receipt_category);
        matchesReceiptCategory = selectedReceiptCategories.includes(receiptCat);
      }

      let matchesPaymentMethod = true;
      if (selectedPaymentMethods && selectedPaymentMethods.length > 0) {
        const normalize = (s = "") =>
          s.toLowerCase().replace(/\s+/g, " ").trim();
        const rNorm = normalize(r.paymentType || "");
        const isCash = (val) => {
          const v = normalize(val);
          return (
            v === "cash" || v.startsWith("cash *") || v.startsWith("cash*")
          );
        };
        matchesPaymentMethod = selectedPaymentMethods.some((sel) => {
          if (isCash(sel)) return isCash(rNorm);
          return normalize(sel) === rNorm;
        });
      }

      let matchesTaxTypes = true;
      if (selectedTaxAndTipsTypes && selectedTaxAndTipsTypes.length > 0) {
        const taxLabels = Array.isArray(r?.receipt_tax_values)
          ? r.receipt_tax_values.map(toTaxLabel)
          : [];
        matchesTaxTypes = taxLabels.some((lbl) =>
          selectedTaxAndTipsTypes.includes(lbl)
        );
      }

      return (
        matchesSearch &&
        matchesPrice &&
        matchesDate &&
        matchesMerchants &&
        matchesCategory &&
        matchesReceiptCategory &&
        matchesPaymentMethod &&
        matchesTaxTypes
      );
    });

    return filtered;
  };

  const filteredReceipts = getFilteredReceipts();

  return (
    <div className="min-h-screen bg-white font-dmsans">
      <Header />
      {loading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <PropagateLoader color="#1e49f5" size={15} />
        </div>
      ) : (
        <>
          {showTotalModal && (
            <TotalFilterModel
              onClose={() => setShowTotalModal(false)}
              onApply={(selection) => setSelectedPriceFilter(selection)}
              initialSelected={selectedPriceFilter}
            />
          )}

          {activeMenu === "filter" && (
            <div onClick={(e) => e.stopPropagation()} className="..."></div>
          )}

          {activeMenu === "sort" && (
            <div onClick={(e) => e.stopPropagation()} className="..."></div>
          )}

          {activeMenu === "option" && (
            <div onClick={(e) => e.stopPropagation()} className="..."></div>
          )}

          {showDateModal && (
            <DateFilterModal
              onSelect={(range) => setSelectedDateRange(range)}
              onClose={() => setShowDateModal(false)}
            />
          )}

          {showMerchantModal && (
            <MerchantFilterModal
              onClose={() => setShowMerchantModal(false)}
              onApply={(merchants) => setSelectedMerchants(merchants)}
            />
          )}

          {showExpenseTypeModal && (
            <ExpenseTypeFilterModel
              onClose={() => setshowExpenseTypeModal(false)}
              onApply={(expenseCategory) =>
                setSelectedExpenseCategory(expenseCategory)
              }
              initialSelected={selectedExpenseCategory}
            />
          )}

          {showReceiptCategoryModal && (
            <ReceiptCategoryFilterModel
              onClose={() => setShowReceiptCategoryModal(false)}
              onApply={(categories) => setSelectedReceiptCategories(categories)}
              initialSelected={selectedReceiptCategories}
            />
          )}

          {showMerchantModal && (
            <MerchantFilterModal
              onClose={() => setShowMerchantModal(false)}
              onApply={(merchants) => setSelectedMerchants(merchants)}
              initialSelected={selectedMerchants}
            />
          )}

          {showPaymentMethodModal && (
            <PaymentFilterMethod
              onClose={() => setShowPaymentMethodModal(false)}
              onApply={(paymentMethods) =>
                setSelectedPaymentMethods(paymentMethods)
              }
              initialSelected={selectedPaymentMethods}
            />
          )}

          {showTaxTypesModal && (
            <TaxtypesAndTipsFilterModel
              onClose={() => setShowTaxTypesModal(false)}
              onApply={handleApplyTaxTypes}
              intialSelected={selectedTaxAndTipsTypes}
            />
          )}

          <div className="relative">
            <Slider
              dots={false}
              infinite
              speed={700}
              autoplay
              autoplaySpeed={3000}
              slidesToShow={1}
              slidesToScroll={1}
              arrows={false}
            >
              {[
                "Track Expenses",
                "Organize Receipts",
                "Visual Reports",
                "Maximize Tax Deductions",
                "Create Reports",
              ].map((t, i) => (
                <div
                  key={i}
                  className="bg-blue-600 p-12 text-white text-center shadow"
                >
                  <h1 className="text-5xl font-black mb-3">{t}</h1>
                  <p className="text-2xl">AI-Powered Tools</p>
                </div>
              ))}
            </Slider>
          </div>

          <div className="px-6 pt-5 border rounded-2xl bg-white shadow-lg">
            <div className="bg-gray-200 px-6 py-4 font-semibold text-gray-800 flex justify-between items-center border-b rounded-[50px]">
              <h2 className="text-2xl font-bold text-gray-800">Receipts</h2>

              <div className="flex items-center gap-2 relative ml-auto">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu((prev) =>
                        prev === "filter" ? null : "filter"
                      );
                      localStorage.removeItem("selectedMerchants");
                    }}
                    className="flex items-center justify-center gap-x-2 border border-blue-500 text-blue-600 font-bold px-4 py-1.5 rounded-full text-sm m-0"
                    style={{ width: "135px" }}
                  >
                    <Filter size={16} /> Filter
                  </button>
                  {activeMenu === "filter" && (
                    <div className="absolute top-12 right-0 bg-white text-sm text-gray-700 rounded-lg shadow-lg w-56 z-50 border">
                      <ul className="divide-y divide-gray-200">
                        {[
                          "Date",
                          "Expense Type",
                          "Merchant",
                          "Expense Category",
                          "Payment Method",
                          "Tax Types & Tips",
                          "Total",
                        ].map((item) => (
                          <li
                            key={item}
                            className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                            onClick={() => {
                              setActiveMenu(null);
                              if (item === "Total") setShowTotalModal(true);
                              if (item === "Date") setShowDateModal(true);
                              if (item == "Merchant")
                                setShowMerchantModal(true);
                              if (item == "Expense Category")
                                setshowExpenseTypeModal(true);
                              if (item === "Expense Type")
                                setShowReceiptCategoryModal(true);
                              if (item === "Payment Method")
                                setShowPaymentMethodModal(true);
                              if (item === "Tax Types & Tips")
                                setShowTaxTypesModal(true);
                            }}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu((prev) =>
                        prev === "sort" ? null : "sort"
                      );
                    }}
                    className="flex items-center justify-center gap-x-2 border border-blue-500 text-blue-600 font-bold px-4 py-1.5 rounded-full text-sm m-0"
                    style={{ width: "135px" }}
                  >
                    <SortAsc size={16} /> Sort
                  </button>
                  {activeMenu === "sort" && (
                    <div className="absolute mt-2 right-0 bg-white text-sm text-gray-700 rounded-lg shadow-lg w-40 z-50 border">
                      <ul className="divide-y divide-gray-200">
                        <li
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                          onClick={() => {
                            setSortOrder("az");
                            setSortAmount(null);
                            setSortDate(null);
                            setActiveMenu(null);
                          }}
                        >
                          A to Z
                        </li>
                        <li
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                          onClick={() => {
                            setSortOrder("za");
                            setSortAmount(null);
                            setSortDate(null);
                            setActiveMenu(null);
                          }}
                        >
                          Z to A
                        </li>
                        <li
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                          onClick={() => {
                            setSortAmount("asc");
                            setSortOrder(null);
                            setSortDate(null);
                            setActiveMenu(null);
                          }}
                        >
                          Lowest Amount
                        </li>
                        <li
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                          onClick={() => {
                            setSortAmount("desc");
                            setSortOrder(null);
                            setSortDate(null);
                            setActiveMenu(null);
                          }}
                        >
                          Highest Amount
                        </li>
                        <li
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                          onClick={() => {
                            setSortDate("newest");
                            setSortOrder(null);
                            setSortAmount(null);
                            setActiveMenu(null);
                          }}
                        >
                          Newest First
                        </li>
                        <li
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                          onClick={() => {
                            setSortDate("oldest");
                            setSortOrder(null);
                            setSortAmount(null);
                            setActiveMenu(null);
                          }}
                        >
                          Oldest First
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search transactions"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-5 py-1.5 pr-10 rounded-full border border-gray-300 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 m-0"
                    style={{ width: "240px" }}
                  />
                  <Search
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                </div>

                <div className="relative">
                  <button
                    className="text-lg font-black text-blue-600 hover:text-blue-800 m-0 py-0"
                    style={{ width: "auto" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu((prev) =>
                        prev === "option" ? null : "option"
                      );
                    }}
                  >
                    Create Report
                  </button>

                  {activeMenu === "option" && (
                    <div
                      className="absolute mt-4 right-1 bg-white text-black rounded shadow-md w-44 z-50 border"
                      style={{ top: "36px" }}
                    >
                      <SummaryReport receipts={filteredReceipts} />
                      <button
                        onClick={() => {
                          setShowTaxPopup(true);
                          setActiveMenu(null);
                        }}
                        className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                      >
                        Tax Report
                      </button>
                      <button
                        onClick={() => {
                          setShowCustomizedReport(true);
                          setActiveMenu(null);
                        }}
                        className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                      >
                        Customized Report
                      </button>
                    </div>
                  )}

                  <TaxTypePopup
                    show={showTaxPopup}
                    onClose={() => setShowTaxPopup(false)}
                    onApply={(list) => {
                      console.log("Tax-filtered receipts:", list);
                    }}
                    selectedTaxTypes={selectedTaxTypes}
                    setSelectedTaxTypes={setSelectedTaxTypes}
                    filteredReceipts={filteredReceipts}
                  />

                  {showCustomizedReport && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                      <div className="bg-white rounded-lg p-6 w-full max-w-5xl relative">
                        <div className="flex justify-between items-center">
                          <button
                            onClick={() => setShowCustomizedReport(false)}
                            className="text-gray-500 hover:text-red-500 font-bold text-lg w-auto m-0 p-0"
                          >
                            ✕
                          </button>
                          <h4 className="text-lg font-semibold text-center flex-1">
                            CUSTOMIZE YOUR REPORT
                          </h4>
                          <button
                            onClick={() => {
                              if (customizedReportRef.current) {
                                customizedReportRef.current.clearAllFilters();
                              }
                            }}
                            className="text-blue-600 hover:underline font-medium w-auto m-0 p-0"
                          >
                            Clear All
                          </button>
                        </div>
                        <CustomizedReport
                          ref={customizedReportRef}
                          receipts={receipts}
                          onClose={() => setShowCustomizedReport(false)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <ActiveFiltersBar
              selectedPriceFilter={selectedPriceFilter}
              selectedDateRange={selectedDateRange}
              selectedMerchants={selectedMerchants}
              selectedExpenseCategory={selectedExpenseCategory}
              selectedReceiptCategories={selectedReceiptCategories}
              selectedPaymentMethods={selectedPaymentMethods}
              selectedTaxAndTipsTypes={selectedTaxAndTipsTypes}
              sortAmount={sortAmount}
              sortDate={sortDate}
              sortOrder={sortOrder}
              onRemoveFilter={(key) => {
                if (key === "price") setSelectedPriceFilter(null);
                if (key === "date") setSelectedDateRange(null);
                if (key === "merchant") setSelectedMerchants([]);
                if (key === "expenseCategory") setSelectedExpenseCategory([]);
                if (key === "receiptCategory") setSelectedReceiptCategories([]);
                if (key === "paymentMethod") setSelectedPaymentMethods([]);
                if (key === "taxTypes") setSelectedTaxAndTipsTypes([]);
                if (key === "sortOrder") setSortOrder(null);
                if (key === "sortDate") setSortDate(null);
                if (key === "sortAmount") setSortAmount(null);
              }}
              onClearAll={() => {
                setSelectedPriceFilter(null);
                setSelectedDateRange(null);
                setSelectedMerchants([]);
                setSelectedExpenseCategory([]);
                setSelectedReceiptCategories([]);
                setSelectedPaymentMethods([]);
                setSelectedTaxAndTipsTypes([]);
                setSortOrder(null);
                setSortDate(null);
                setSortAmount(null);
                localStorage.removeItem("selectedMerchants");
                localStorage.removeItem("selectedTaxAndTipsTypes");
              }}
            />

            <table className="bg-white font-semibold text-gray-700 uppercase text-lg w-full">
              <tr>
                <th className="py-4 px-6 w-[11.5%] text-left">Date</th>
                <th className="py-4 px-6 w-[12.5%] text-center">Type</th>
                <th className="py-4 px-6 w-[12.5%] text-left">Merchant</th>
                <th className="py-4 px-6 w-[12.5%] text-center">Category</th>
                <th className="py-4 px-6 w-[13.5%] text-center">Description</th>
                <th className="py-4 px-6 w-[13.5%] text-left">Payment Method</th>
                <th className="py-4 px-6 w-[11.5%] text-center">Total</th>
                <th className="py-4 px-6 w-[12.5%] text-center">Actions</th>
              </tr>          
            </table>

            {sortedYears.map((year) => {
              const yearReceipts = (groupedByYear[year] || [])
                .filter((r) => filteredReceipts.includes(r))
                .sort((a, b) => {
                  if (sortAmount) {
                    const priceA = Number(a.purchasePrice) || 0;
                    const priceB = Number(b.purchasePrice) || 0;
                    return sortAmount === "asc"
                      ? priceA - priceB
                      : priceB - priceA;
                  }
                  if (sortDate) {
                    const dateA = a.product_date ? Number(a.product_date) : 0;
                    const dateB = b.product_date ? Number(b.product_date) : 0;
                    return sortDate === "newest"
                      ? dateB - dateA
                      : dateA - dateB;
                  }
                  if (sortOrder) {
                    const nameA = a.storeName?.toLowerCase() || "";
                    const nameB = b.storeName?.toLowerCase() || "";
                    return sortOrder === "az"
                      ? nameA.localeCompare(nameB)
                      : nameB.localeCompare(nameA);
                  }
                  const dateA = a.product_date ? Number(a.product_date) : 0;
                  const dateB = b.product_date ? Number(b.product_date) : 0;
                  return dateB - dateA;
                });

              if (!yearReceipts || yearReceipts.length === 0) return null;

              const total = yearReceipts.reduce(
                (sum, r) => sum + (Number(r.purchasePrice) || 0),
                0
              );

              return (
                <table key={year} className="w-full">
                   <thead>
                    <tr>
                      <th colSpan={6} className="bg-gray-200 px-6 py-3 font-semibold text-gray-800 text-left">
                        {year} ({yearReceipts.length} Receipts)
                      </th>                      
                      <th className="bg-gray-200 px-6 py-3 font-semibold text-gray-800 text-center">
                        TOTAL: {formatCurrency(total)}
                      </th>
                      <th className="bg-gray-200 px-6 py-3 font-semibold text-gray-800 text-left"></th>
                    </tr>
                  </thead>

                  <tbody>
                    {yearReceipts.map((r, idx) => (
                      <tr
                        key={r.id || idx}                        
                      >
                        <td className="px-6 py-4 text-left w-[11.5%]">
                          {r.product_date
                            ? new Date(
                                Number(r.product_date) * 1000
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "—"}
                        </td>
                        <td className="px-6 py-4 font-bold text-center w-[12.5%]">
                          {r.receipt_category == 0
                            ? "Personal"
                            : r.receipt_category == 1
                            ? "Business"
                            : "—"}
                        </td>
                        <td className="px-6 py-4 text-left w-[12.5%]">
                          <span className="flex items-center gap-2">
                            <img
                              src={
                                r.store_image ||
                                `https://logo.clearbit.com/${r.merchant
                                  ?.replace(/\s/g, "")
                                  .toLowerCase()}.com`
                              }
                              alt={r.merchant || "Merchant"}
                              className="w-6 h-6 rounded"
                            />
                            <span>{r.storeName || "—"}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center w-[12.5%]">{r.expense_type || "—"}</td>
                        <td className="px-6 py-4 text-center w-[13.5%]">{r.product_name || "—"}</td>
                        <td className="px-6 py-4 text-left w-[13.5%]">
                          <span className="inline-flex items-center gap-2">
                            {getPaymentLogo(r) && (
                              <img
                                src={getPaymentLogo(r)}
                                alt="logo"
                                className="w-6 h-6 object-contain"
                              />
                            )}
                            <span>{getPaymentDisplayName(r)}</span>
                          </span>
                        </td>
                        <td className={`font-semibold px-6 py-4 text-center w-[11.5%] ${
                            Number(r.purchasePrice) < 0
                              ? "text-red-600"
                              : "text-green-700"
                          }`}
                        >
                          {formatCurrency(r.purchasePrice || 0)}
                        </td>
                        <td className="px-6 py-4 w-[12.5%]">
                          <button
                            onClick={() => {
                              setSelectedReceipt(r);
                              setSelectedIndex(idx);
                            }}
                            className="text-blue-600 font-medium text-center m-0 p-0 hover:underline"
                          >
                            View
                          </button>

                          {selectedReceipt?.id === r.id && (
                            <>
                              <ReceiptDetail
                                receipt={selectedReceipt}
                                receiptList={filteredReceipts}
                                selectedIndex={selectedIndex}
                                setSelectedIndex={setSelectedIndex}
                                onSelectReceipt={(receipt, index) => {
                                  setSelectedReceipt(receipt);
                                  setSelectedIndex(index);
                                }}
                                onClose={() => setSelectedReceipt(null)}
                              />
                              {isModalLoading && (
                                <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50">
                                  <div className="text-blue-600 font-semibold text-xl animate-pulse">
                                    Loading...
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>                  
                </table>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default HomePage;