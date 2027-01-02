export function calculateItemsTotal(items = []) {
  return items.reduce(
    (sum, item) =>
      sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
    0
  );
}

export function validateItemDetails(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return "At least one item detail is required";
  }

  const hasInvalidItem = items.some((item) => {
    const hasName = Boolean(item.name?.trim());
    const qty = Number(item.qty);
    const hasPrice = item.unitPrice !== "" && item.unitPrice !== null && item.unitPrice !== undefined;
    const price = Number(item.unitPrice);
    return !hasName || Number.isNaN(qty) || qty <= 0 || !hasPrice || Number.isNaN(price) || price <= 0;
  });

  if (hasInvalidItem) {
    return "All item details (name, qty, and price) are required and must be greater than 0";
  }

  return "";
}
