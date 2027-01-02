import {
  formatCurrency,
  formatIdrInput,
  handleIdrInputChange,
} from "../utils/formatCurrency";
import Button from "./Button";

export function ItemDetailsTable({
  items = [],
  onChange,
  priceLabel = "Unit Price",
  totalLabel = "Total Price",
  required = true,
  error = "",
}) {
  const handleItemChange = (index, field, value) => {
    onChange(
      items.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    onChange([...items, { name: "", qty: 1, unitPrice: "" }]);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        Item Details
        {required && <span className="text-red-500"> *</span>}
      </label>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
            <tr>
              <th className="px-3 py-2.5 w-10 text-center">No</th>
              <th className="px-3 py-2.5 min-w-[160px]">Item Name</th>
              <th className="px-3 py-2.5 w-24">Qty</th>
              <th className="px-3 py-2.5 min-w-[140px]">{priceLabel}</th>
              <th className="px-3 py-2.5 min-w-[140px]">{totalLabel}</th>
              <th className="px-3 py-2.5 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {items.map((item, idx) => {
              const rowTotal =
                (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
              return (
                <tr key={idx}>
                  <td className="px-3 py-2 text-center text-slate-500 font-medium">
                    {idx + 1}
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        handleItemChange(idx, "name", e.target.value)
                      }
                      placeholder="Item name"
                      required={required}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={item.qty}
                      onChange={(e) =>
                        handleItemChange(
                          idx,
                          "qty",
                          e.target.value.replace(/\D/g, "")
                        )
                      }
                      required={required}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatIdrInput(item.unitPrice)}
                      onChange={(e) =>
                        handleIdrInputChange(e, (unitPrice) =>
                          handleItemChange(idx, "unitPrice", unitPrice)
                        )
                      }
                      placeholder="0"
                      required={required}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2 font-medium text-slate-800 whitespace-nowrap">
                    {formatCurrency(rowTotal)}
                  </td>
                  <td className="px-2 py-2 text-center">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="text-red-500 hover:text-red-700 text-xs font-semibold cursor-pointer"
                        aria-label="Remove row"
                      >
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Button type="button" variant="outline" fullWidth onClick={addItem}>
        + Add Item
      </Button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default ItemDetailsTable;
