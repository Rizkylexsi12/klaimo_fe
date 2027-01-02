import { useState } from "react";
import Button from "./Button";
import PdfUpload from "./PdfUpload";
import ItemDetailsTable from "./ItemDetailsTable";
import { companies } from "../data/companies";
import { useLanguage } from "../contexts/LanguageContext";
import { formatCurrency } from "../utils/formatCurrency";
import {
  calculateItemsTotal,
  validateItemDetails,
} from "../utils/validateItems";

export function ReimbursementForm({
  onSubmit,
  onSaveDraft,
  defaultCompany,
  budgets,
  user,
  initialData,
}) {
  const { t } = useLanguage();
  const today = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    category: initialData?.category || "transport",
    typeExpense: initialData?.typeExpense || "operational",
    underPT: defaultCompany || initialData?.underPT || "pt-klaimo-indonesia",
    department: initialData?.department || "marketing-sales",
    accountType: initialData?.accountType || "transfer",
    bankName: initialData?.bankName || user?.bankName || "",
    accountNumber: initialData?.accountNumber || user?.accountNumber || "",
    accountName: initialData?.accountName || user?.accountName || "",
    date: initialData?.date || today,
    invoiceDate: initialData?.invoiceDate || today,
    invoiceNumber: initialData?.invoiceNumber || "",
    description: initialData?.description || "",
  });

  const [attachment, setAttachment] = useState(null);
  const [attachmentError, setAttachmentError] = useState("");
  const [itemsError, setItemsError] = useState("");
  const [items, setItems] = useState(
    Array.isArray(initialData?.items) && initialData.items.length > 0
      ? initialData.items.map(({ name, qty, unitPrice }) => ({
        name: name || "",
        qty: qty ?? 1,
        unitPrice: unitPrice ?? "",
      }))
      : [{ name: "", qty: 1, unitPrice: "" }]
  );
  const itemsTotal = calculateItemsTotal(items);
  const budget = budgets?.find((b) => b.category === formData.category);
  const exceedsBudget = budget && itemsTotal > budget.remaining;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const itemValidationError = validateItemDetails(items);
    if (itemValidationError) {
      setItemsError(itemValidationError);
      return;
    }
    if (itemsTotal <= 0 || !formData.description) return;
    if (exceedsBudget) return;
    if (!attachment) {
      setAttachmentError("Invoice attachment (PDF/JPG/PNG) is required");
      return;
    }

    onSubmit({
      ...formData,
      amount: String(itemsTotal),
      draftId: initialData?.id,
      items: items.map((item) => ({
        ...item,
        totalPrice: (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
      })),
      attachment: {
        file: attachment,
        name: attachment.name,
        size: attachment.size,
        url: URL.createObjectURL(attachment),
      },
      id: Date.now(),
      status: "pending",
      submittedDate: new Date().toISOString(),
    });
  };

  const baseInputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20";
  const inputClass = `${baseInputClass} h-[42px]`;

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Category
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="transport">Transport</option>
            <option value="office">Office Supplies</option>
            <option value="meals">Meals &amp; Beverages</option>
            <option value="medical">Medical</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Expense Type
          </label>
          <select
            name="typeExpense"
            value={formData.typeExpense}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="operational">Operational</option>
            <option value="entertainment">Entertainment</option>
            <option value="project">Project Expense</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Company (PT)
          </label>
          <select
            name="underPT"
            disabled
            value={formData.underPT}
            onChange={handleChange}
            className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed`}
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Department
          </label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="marketing-sales">Marketing & Sales</option>
            <option value="hr-ga">HR & GA</option>
            <option value="admin-finance">Admin & Finance</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Invoice Number
          </label>
          <input
            type="text"
            name="invoiceNumber"
            value={formData.invoiceNumber}
            onChange={handleChange}
            placeholder="INV-2026-XXXX"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Invoice Date
          </label>
          <input
            type="date"
            name="invoiceDate"
            value={formData.invoiceDate}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Payment Method
          </label>
          <select
            name="accountType"
            value={formData.accountType}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="" disabled>
              Select payment method
            </option>
            <option value="transfer">Transfer</option>
            <option value="va">Virtual Account</option>
            <option value="cash">Cash</option>
            <option value="check-giro">Check / Giro</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Bank Name
          </label>
          <select
            name="bankName"
            value={formData.accountType === "cash" ? "" : formData.bankName}
            onChange={handleChange}
            disabled={formData.accountType === 'cash'}
            required={formData.accountType !== 'cash'}
            className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed`}
          >
            <option value="" disabled>
              {formData.accountType === "cash"
                ? "Not required for cash"
                : "Select bank"}
            </option>
            <option value="bca">BCA</option>
            <option value="mandiri">Mandiri</option>
            <option value="bri">BRI</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Account Number
          </label>
          <input
            type="text"
            name="accountNumber"
            value={formData.accountType === 'cash' ? '' : formData.accountNumber}
            onChange={handleChange}
            placeholder={
              formData.accountType === 'cash'
                ? 'Not required for cash'
                : 'Enter account number'
            }
            disabled={formData.accountType === 'cash'}
            required={formData.accountType !== 'cash'}
            className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Recipient Name
          </label>
          <input
            type="text"
            name="accountName"
            value={formData.accountName}
            onChange={handleChange}
            placeholder="Account holder name"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Expense Description
          </label>
          <textarea
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the details of your reimbursement expense..."
            className={baseInputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <ItemDetailsTable
            items={items}
            onChange={(nextItems) => {
              setItems(nextItems);
              if (itemsError) setItemsError("");
            }}
            required
            error={itemsError}
          />
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="text-sm font-medium text-slate-700">
              Requested Amount (IDR)
            </span>
            <span className="text-base font-bold text-slate-900">
              {formatCurrency(itemsTotal)}
            </span>
          </div>
          {exceedsBudget && (
            <p className="text-xs text-red-500 mt-1.5">
              Amount exceeds remaining category budget (
              {formatCurrency(budget.remaining)})
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <PdfUpload
            label="Invoice / Receipt Attachment (PDF/JPG/PNG)"
            required
            file={attachment}
            onChange={(f) => {
              setAttachment(f);
              if (f) setAttachmentError("");
            }}
          />
          {attachmentError && (
            <p className="text-xs text-red-500 mt-1.5">{attachmentError}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onSaveDraft && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onSaveDraft({
                ...formData,
                amount: String(itemsTotal),
                items,
                type: "reimbursement",
                id: initialData?.id,
              })
            }
          >
            {t("saveDraft")}
          </Button>
        )}
        <Button type="submit">Submit Request</Button>
      </div>
    </form>
  );
}

export default ReimbursementForm;
