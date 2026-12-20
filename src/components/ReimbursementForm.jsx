import { useState } from "react";
import Button from "./Button";
import PdfUpload from "./PdfUpload";
import ItemDetailsTable from "./ItemDetailsTable";

export function ReimbursementForm({ onSubmit, defaultCompany, budgets, user }) {
  const today = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    category: "transport",
    typeExpense: "operational",
    underPT: defaultCompany || "pt-klaimo-indonesia",
    department: "marketing-sales",
    amount: "",
    accountType: user?.accountType || "rekening",
    accountNumber: user?.accountNumber || "",
    accountName: user?.accountName || "",
    date: today,
    invoiceDate: today,
    invoiceNumber: "",
    description: "",
  });

  const [attachment, setAttachment] = useState(null);
  const budget = budgets?.find((b) => b.category === formData.category);
  const exceedsBudget =
    budget && Number(formData.amount) > budget.remaining;
  const [attachmentError, setAttachmentError] = useState("");
  const [items, setItems] = useState([{ name: "", qty: 1, unitPrice: "" }]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;
    if (exceedsBudget) return;
    if (!attachment) {
      setAttachmentError("Invoice attachment (PDF) is required");
      return;
    }

    onSubmit({
      ...formData,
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

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20";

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
            disabled={Boolean(defaultCompany)}
            value={formData.underPT}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="pt-klaimo-indonesia">PT Klaimo Indonesia</option>
            <option value="pt-klaimo-digital">PT Klaimo Digital</option>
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
            Amount (IDR)
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="e.g. 350000"
            className={inputClass}
            required
          />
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
            Transaction Date
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed`}
            disabled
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
            Destination Account Type
          </label>
          <select
            name="accountType"
            value={formData.accountType}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="rekening">Bank Account</option>
            <option value="va">Virtual Account</option>
            <option value="cash">Cash</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Account Number / VA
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

        <div className="sm:col-span-2">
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
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <ItemDetailsTable items={items} onChange={setItems} />
        </div>

        <div className="sm:col-span-2">
          <PdfUpload
            label="Invoice / Receipt Attachment (PDF)"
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

      <div className="flex justify-end pt-2">
        <Button type="submit">Submit Request</Button>
      </div>
    </form>
  );
}

export default ReimbursementForm;
