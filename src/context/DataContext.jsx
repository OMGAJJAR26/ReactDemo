import React, { createContext, useContext, useState, useEffect } from "react";

const DataContext = createContext();
const BASE_URL = "/api";

// Helpers for payment display
const onlyDigits = (s) => (s ?? "").toString().replace(/\D/g, "");
const getLast4 = (cardNumber, hintedLast4) => {
  if (hintedLast4 && /^\d{4}$/.test(hintedLast4)) return hintedLast4;
  const digits = onlyDigits(cardNumber);
  return digits.length >= 4 ? digits.slice(-4) : "";
};
const maskToLast4 = (cardNumber, hintedLast4) => {
  const last4 = getLast4(cardNumber, hintedLast4);
  if (!last4) return "";
  const digits = onlyDigits(cardNumber);
  const maskedLen = Math.max(0, digits.length - 4);
  return `${"•".repeat(maskedLen)}${last4}`;
};

// Build display from API receipt fields with card_issuer_name first
function formatPaymentDisplayFromReceipt(r) {
  const issuer = (r?.card_issuer_name ?? "").toString().trim();   
  const brand =
    (r?.paymentBrand ??
      r?.payment_method_name ??
      r?.paymentType ??
      "").toString().trim();
  const last4 = getLast4(r?.card_number, r?.card_last4);
  const masked = maskToLast4(r?.card_number, r?.card_last4);
  const logoUrl = r?.payment_logo_url ?? r?.paymentLogoUrl ?? null;

  if (issuer) {
    // Issuer present -> prefer issuer + last4
    if (last4) {
      return { title: `${issuer} •${last4}`, subtitle: masked, logoUrl };
    }
    return { title: issuer, logoUrl };
  }

  // No issuer -> use brand/name + last4 if available
  if (brand) {
    if (last4) {
      return { title: `${brand} •${last4}`, subtitle: masked, logoUrl };
    }
    return { title: brand, logoUrl };
  }

  // Fallback to type literal
  const typeTitle = (r?.paymentType ?? "Payment Method").toString().toUpperCase();
  if (last4) {
    return { title: `${typeTitle} •${last4}`, subtitle: masked, logoUrl };
  }
  return { title: typeTitle, logoUrl };
}

export const DataProvider = ({ children }) => {
  const [receipts, setReceipts] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [storeNames, setStoreNames] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [note, setNote] = useState([]);
  const [receiptImage, setReceiptImage] = useState([]);
  const [receiptTaxValues, setReceiptTaxValues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [receiptCategory, setReceiptCategory] = useState([]);
  const [expenseType, setExpenseType] = useState([]);
  const [taxData, setTaxData] = useState([]);
  const [purchasePrice, setPurchasePrice] = useState([]);
  const [dataContent, setDataContent] = useState(null);
  const [storeImage, setStoreImage] = useState(null);

  const clearDataContent = () => setDataContent(null);

  const calculateSubtotal = (receipt) => {
    const purchasePrice = parseFloat(receipt.purchasePrice) || 0;
    const totalTax =
      receipt.receipt_tax_values?.reduce((sum, tax) => {
        return sum + (parseFloat(tax.tax_amount) || 0);
      }, 0) || 0;
    return purchasePrice - totalTax;
  };

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    const date_time_stamp = 14000997;

    if (!token) {
      setError("No authentication token found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch user
      const userRes = await fetch(`${BASE_URL}/user/getuserdetails`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accesstoken: token,
        },
      });
      if (!userRes.ok) throw new Error("Failed to fetch user data");
      const userData = await userRes.json();
      const fk_user_id = userData?.id;

      // Fetch receipts
      const receiptRes = await fetch(
        `${BASE_URL}/user/getreceiptfromdatev1?fk_user_id=${fk_user_id}&date_time_stamp=${date_time_stamp}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accesstoken: token,
          },
        }
      );
      if (!receiptRes.ok) throw new Error("Failed to fetch receipts");
      const receiptData = await receiptRes.json();

      // Build formatted receipts with subtotal and paymentDisplay using card_issuer_name
      const formattedReceipts = Array.isArray(receiptData)
        ? receiptData.map((r) => {
            const paymentDisplay = formatPaymentDisplayFromReceipt(r);
            return {
              ...r,
              subtotal: calculateSubtotal(r),
              paymentDisplay, // { title, subtitle?, logoUrl? }
            };
          })
        : [];

      // Fetch tax data
      const taxesRes = await fetch("/api/tax/getTax?date_time_stamp=0", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accesstoken: token,
        },
      });
      if (!taxesRes.ok) throw new Error("Failed to fetch tax data");
      const taxesData = await taxesRes.json();

      // Set states
      setReceipts(formattedReceipts);
      setTaxData(taxesData);

      setMerchants([
        ...new Set(formattedReceipts.map((r) => r.storeName).filter(Boolean)),
      ]);
      setStoreImage([
        ...new Set(formattedReceipts.map((r) => r.store_image).filter(Boolean)),
      ]);
      setPurchasePrice([
        ...new Set(
          formattedReceipts.map((r) => r.purchasePrice).filter(Boolean)
        ),
      ]);
      setExpenseCategories([
        ...new Set(
          formattedReceipts.map((r) => r.expense_type).filter(Boolean)
        ),
      ]);
      setStoreNames([
        ...new Set(formattedReceipts.map((r) => r.storeName).filter(Boolean)),
      ]);
      setPaymentMethods([
        ...new Set(formattedReceipts.map((r) => r.paymentType).filter(Boolean)),
      ]);
      setNote([
        ...new Set(formattedReceipts.map((r) => r.notes).filter(Boolean)),
      ]);
      setReceiptImage([
        ...new Set(
          formattedReceipts.map((r) => r.receipt_image).filter(Boolean)
        ),
      ]);

      // Unique tax items by name+rate
      const flatTaxItems = formattedReceipts.flatMap((r) =>
        Array.isArray(r?.receipt_tax_values) ? r.receipt_tax_values : []
      );
      const uniqueTaxMap = new Map();
      for (const tax of flatTaxItems) {
        const name = (tax?.tax_name ?? "").toString().trim();
        const rate = (tax?.tax_rate ?? "").toString().trim();
        const key = `${name}|${rate}`;
        if (!uniqueTaxMap.has(key)) uniqueTaxMap.set(key, tax);
      }
      setReceiptTaxValues(Array.from(uniqueTaxMap.values()));

      setExpenseType([
        ...new Set(formattedReceipts.map((r) => String(r.receipt_category))),
      ]);
    } catch (err) {
      setError(err.message);
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const clearAllData = () => {
    setReceipts([]);
    setMerchants([]);
    setExpenseCategories([]);
    setStoreNames([]);
    setPaymentMethods([]);
    setNote([]);
    setReceiptImage([]);
    setReceiptTaxValues([]);
    setReceiptCategory([]);
    setExpenseType([]);
    setTaxData([]);
    setStoreImage([]);
    setPurchasePrice([]);
    setDataContent(null);
  };

  return (
    <DataContext.Provider
      value={{
        receipts,
        merchants,
        purchasePrice,
        expenseCategories,
        storeNames,
        receiptCategory,
        expenseType,
        paymentMethods,
        receiptTaxValues,
        note,
        receiptImage,
        storeImage,
        taxData,
        loading,
        error,
        refreshData: fetchData,
        calculateSubtotal,
        setDataContent,
        clearDataContent,
        clearAllData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
