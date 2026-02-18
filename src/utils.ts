export const safe_to_string = (value: unknown): string => {
  if (value === null || value === undefined) return "-";
  const output = String(value).trim();
  return output.length > 0 ? output : "-";
};

export const safe_to_number = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return 0;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

export const format_date = (value: string | undefined): string => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const to_array = <T>(value: unknown): T[] => {
  return Array.isArray(value) ? (value as T[]) : [];
};
