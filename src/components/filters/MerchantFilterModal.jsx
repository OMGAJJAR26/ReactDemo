import React from "react";
import { useData } from "../../context/DataContext";

const MerchantFilterModal = ({ onClose, onApply, initialSelected = [] }) => {
  const { storeNames } = useData();
  const [selectedMerchants, setSelectedMerchants] =
    React.useState(initialSelected);

  const toggleMerchant = (merchant) => {
    setSelectedMerchants((prev) =>
      prev.includes(merchant)
        ? prev.filter((m) => m !== merchant)
        : [...prev, merchant]
    );
  };

  const handleApply = () => {
    const saved = localStorage.getItem("selectedMerchants");
    const prevMerchants = saved ? JSON.parse(saved) : [];

    const merged = Array.from(
      new Set([...prevMerchants, ...selectedMerchants])
    );

    localStorage.setItem("selectedMerchants", JSON.stringify(merged));

    onApply(merged);
    onClose();
  };

  const handleClearAll = () => {
    setSelectedMerchants([]);
    localStorage.removeItem("selectedMerchants");
  };

  const normalize = (s = "") =>
    s
      .toString()
      .trim()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\s+/g, " ")
      .toLowerCase();

  const uniqueMerchants = React.useMemo(() => {
    const map = new Map();
    (storeNames || []).forEach((name) => {
      const key = normalize(name);
      if (!map.has(key)) map.set(key, name);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [storeNames]);

  const handleSelectAll = () => {
    setSelectedMerchants(uniqueMerchants);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
      <div
        className="bg-white rounded-lg shadow-lg p-6"
        style={{ width: "22rem" }}
      >
        <h2 className="text-lg font-semibold mb-4">Select Merchants</h2>
        <div className="max-h-48 overflow-y-auto">
          {uniqueMerchants.map((merchant) => (
              <label
                key={merchant}
                className="flex items-center space-x-2 mb-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedMerchants.includes(merchant)}
                  onChange={() => toggleMerchant(merchant)}
                  style={{ width: "auto" }}
                />
                <span>{merchant}</span>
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

export default MerchantFilterModal;
