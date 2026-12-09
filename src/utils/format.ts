/** "5000" -> "5,000 sq ft"; ranges like "2,000–2,800" pass through. */
export function formatSquareFeet(value: number | string): string {
  const text = typeof value === "number" ? value.toLocaleString("en-US") : value.trim();
  return /sq\s*ft|SF$/i.test(text) ? text : `${text} sq ft`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
