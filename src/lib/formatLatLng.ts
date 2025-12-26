export function formatLatLng(
  value: number | string | null | undefined,
  decimals = 6
): string {
  if (value === null || value === undefined || value === "") return "-";

  const num = typeof value === "string" ? Number(value) : value;
  if (isNaN(num)) return String(value);

  return num.toFixed(decimals);
}
