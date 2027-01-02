export function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
}

export function parseIdrInput(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.replace(/^0+(?=\d)/, "");
}

export function formatIdrInput(value) {
  const digits = parseIdrInput(value);
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function handleIdrInputChange(e, onChange) {
  const input = e.target;
  const rawValue = input.value;
  const cursorPos = input.selectionStart ?? rawValue.length;
  const rawAllDigits = rawValue.replace(/\D/g, "");
  const normalized = parseIdrInput(rawAllDigits);
  const digitsBeforeCursor = Math.max(
    0,
    rawValue.slice(0, cursorPos).replace(/\D/g, "").length -
      (rawAllDigits.length - normalized.length)
  );
  const formatted = formatIdrInput(normalized);

  let nextCursor = 0;
  if (digitsBeforeCursor > 0) {
    let seenDigits = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (/\d/.test(formatted[i])) {
        seenDigits += 1;
        if (seenDigits === digitsBeforeCursor) {
          nextCursor = i + 1;
          break;
        }
      }
    }
    if (seenDigits < digitsBeforeCursor) {
      nextCursor = formatted.length;
    }
  }

  onChange(normalized);

  requestAnimationFrame(() => {
    if (document.activeElement === input) {
      input.setSelectionRange(nextCursor, nextCursor);
    }
  });
}
