export function maskAccountNumber(value) {
  if (!value) return "-";
  const str = String(value).trim();
  if (str.length <= 4) return "•".repeat(str.length);
  return "•".repeat(str.length - 4) + str.slice(-4);
}
