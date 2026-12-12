import { useState } from "react";
import Button from "./Button";

export function ReimbursementForm({ onSubmit }) {
  const today = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    category: "transport",
    typeExpense: "operational",
    underPT: "pt-klaimo-indonesia",
    department: "Marketing",
    amount: "",
    accountType: "rekening",
    accountNumber: "",
    accountName: "",
    date: today,
    invoiceDate: today,
    invoiceNumber: "",
    description: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;

    onSubmit({
      ...formData,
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
            Kategori
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="transport">Transportasi</option>
            <option value="office">Perlengkapan Kantor</option>
            <option value="meals">Konsumsi / Meals</option>
            <option value="medical">Kesehatan / Medis</option>
            <option value="other">Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Tipe Pengeluaran
          </label>
          <select
            name="typeExpense"
            value={formData.typeExpense}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="operational">Operasional</option>
            <option value="entertainment">Entertainment</option>
            <option value="project">Kebutuhan Proyek</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Perusahaan (PT)
          </label>
          <select
            name="underPT"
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
            Departemen
          </label>
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            placeholder="Contoh: Marketing, Finance, IT"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nominal (Rp)
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Contoh: 350000"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nomor Invoice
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
            Tanggal Transaksi
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Tanggal Invoice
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
            Tipe Akun Tujuan
          </label>
          <select
            name="accountType"
            value={formData.accountType}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="rekening">Rekening Bank</option>
            <option value="va">Virtual Account</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nomor Rekening / VA
          </label>
          <input
            type="text"
            name="accountNumber"
            value={formData.accountNumber}
            onChange={handleChange}
            placeholder="Masukkan nomor rekening"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nama Pemilik Rekening
          </label>
          <input
            type="text"
            name="accountName"
            value={formData.accountName}
            onChange={handleChange}
            placeholder="Nama sesuai rekening"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Deskripsi Pengeluaran
          </label>
          <textarea
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            placeholder="Jelaskan detail keperluan biaya reimbursement..."
            className={inputClass}
            required
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit">Kirim Pengajuan</Button>
      </div>
    </form>
  );
}

export default ReimbursementForm;
