import { useState } from "react";
import Button from "./Button";
import PdfUpload from "./PdfUpload";

export function ProcurementForm({ onSubmit }) {
  const today = new Date().toISOString().split("T")[0];
  const [formData, setFormData] = useState({
    category: "office",
    underPT: "pt-klaimo-indonesia",
    department: "marketing-sales",
    amount: "",
    neededDate: today,
    accountType: "rekening",
    accountNumber: "",
    accountName: "",
    description: "",
  });
  const [attachment, setAttachment] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.description) return;

    onSubmit({
      ...formData,
      type: "procurement",
      typeExpense: "procurement",
      date: today,
      invoiceDate: today,
      invoiceNumber: "-",
      attachment: attachment
        ? {
            file: attachment,
            name: attachment.name,
            size: attachment.size,
            url: URL.createObjectURL(attachment),
          }
        : null,
      settlement: null,
      id: Date.now(),
      status: "pending",
      submittedDate: new Date().toISOString(),
    });
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1.5";
  const disabledClass =
    "disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed";

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      <div className="rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-3 text-xs text-indigo-800">
        Pengadaan adalah permintaan dana di muka. Setelah disetujui dan dana
        cair, Anda wajib melaporkan penggunaan dana dengan mengunggah bon dan
        mengisi sisa dana yang dikembalikan.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Kategori Pengadaan</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="office">Perlengkapan Kantor</option>
            <option value="transport">Transportasi</option>
            <option value="meals">Konsumsi / Meals</option>
            <option value="medical">Kesehatan / Medis</option>
            <option value="other">Lainnya</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Perusahaan (PT)</label>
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
          <label className={labelClass}>Departemen</label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="marketing-sales">Marketing &amp; Sales</option>
            <option value="hr-ga">HR &amp; GA</option>
            <option value="admin-finance">Admin &amp; Finance</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Tanggal Dana Dibutuhkan</label>
          <input
            type="date"
            name="neededDate"
            value={formData.neededDate}
            min={today}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Dana yang Diajukan (Rp)</label>
          <input
            type="number"
            min="1"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Contoh: 5000000"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Tipe Akun Pencairan</label>
          <select
            name="accountType"
            value={formData.accountType}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="rekening">Rekening Bank</option>
            <option value="va">Virtual Account</option>
            <option value="cash">Tunai</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Nomor Rekening / VA</label>
          <input
            type="text"
            name="accountNumber"
            value={formData.accountType === "cash" ? "" : formData.accountNumber}
            onChange={handleChange}
            placeholder={
              formData.accountType === "cash"
                ? "Tidak perlu diisi untuk tunai"
                : "Masukkan nomor rekening"
            }
            disabled={formData.accountType === "cash"}
            required={formData.accountType !== "cash"}
            className={`${inputClass} ${disabledClass}`}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Nama Penerima Dana</label>
          <input
            type="text"
            name="accountName"
            value={formData.accountName}
            onChange={handleChange}
            placeholder="Nama penerima dana"
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Keperluan &amp; Rincian Pengadaan</label>
          <textarea
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Jelaskan barang/jasa yang akan diadakan, jumlah, dan perkiraan harga..."
            className={inputClass}
            required
          />
        </div>

        <div className="sm:col-span-2">
          <PdfUpload
            label="Dokumen Pendukung, mis. penawaran (PDF, opsional)"
            file={attachment}
            onChange={setAttachment}
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit">Ajukan Dana Pengadaan</Button>
      </div>
    </form>
  );
}

export default ProcurementForm;
