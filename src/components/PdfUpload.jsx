import { useRef, useState } from "react";

const MAX_SIZE_MB = 5;
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const ACCEPTED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];

function getFileBadge(file) {
  const lowerName = file.name.toLowerCase();
  if (file.type === "image/png" || lowerName.endsWith(".png")) {
    return { label: "PNG", className: "bg-blue-50 text-blue-600" };
  }
  if (
    file.type === "image/jpeg" ||
    lowerName.endsWith(".jpg") ||
    lowerName.endsWith(".jpeg")
  ) {
    return { label: "JPG", className: "bg-emerald-50 text-emerald-600" };
  }
  return { label: "PDF", className: "bg-red-50 text-red-600" };
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function PdfUpload({ label, file, onChange, required = false }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (selected) => {
    if (!selected) return;
    const lowerName = selected.name.toLowerCase();
    const isAllowed =
      ACCEPTED_TYPES.includes(selected.type) ||
      ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!isAllowed) {
      setError("File must be in PDF, JPG, or PNG format");
      return;
    }
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Maximum file size is ${MAX_SIZE_MB} MB`);
      return;
    }
    setError("");
    onChange(selected);
  };

  const handleRemove = () => {
    setError("");
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}

      {file ? (
        (() => {
          const badge = getFileBadge(file);
          return (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`shrink-0 w-9 h-9 rounded-lg text-[10px] font-bold flex items-center justify-center ${badge.className}`}
                >
                  {badge.label}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemove}
                className="shrink-0 text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
              >
                Remove
              </button>
            </div>
          );
        })()
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`rounded-xl border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
            isDragging
              ? "border-indigo-600 bg-indigo-50"
              : "border-slate-300 hover:border-indigo-400 bg-white"
          }`}
        >
          <p className="text-sm text-slate-700">
            <span className="font-semibold text-indigo-600">Choose file</span>{" "}
            or drag and drop here
          </p>
          <p className="text-xs text-slate-500 mt-1">
            PDF, JPG, or PNG, max {MAX_SIZE_MB} MB
          </p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
    </div>
  );
}

export default PdfUpload;
