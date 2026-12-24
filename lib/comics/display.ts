const COLLECTED_EDITION_REGEX =
  /\b(?:paperback|tpb|trade\s+paperback|hardcover|omnibus|graphic\s+novel|compendium)\b/i;

export function formatIssueNumber(
  issueNumber: string | number | null | undefined,
  options?: { prefix?: boolean; fallback?: string }
): string {
  const raw = issueNumber == null ? "" : String(issueNumber);
  const clean = raw.trim().replace(/^#/, "").trim();
  if (
    !clean ||
    clean.toLowerCase() === "null" ||
    clean.toLowerCase() === "undefined" ||
    clean.toLowerCase() === "none" ||
    clean.toLowerCase() === "n/a"
  ) {
    return options?.fallback ?? "";
  }
  return options?.prefix === false ? clean : `#${clean}`;
}

export function formatSeriesIssue(
  series: string | null | undefined,
  issueNumber: string | number | null | undefined,
  options?: { fallbackSeries?: string }
): string {
  const cleanSeries = displaySeries(series || options?.fallbackSeries || "Comic", issueNumber == null ? "" : String(issueNumber));
  const formattedIssue = formatIssueNumber(issueNumber);
  return formattedIssue ? `${cleanSeries} ${formattedIssue}` : cleanSeries;
}

export function isCollectedEditionRecord(record: {
  issue_number?: string | number | null;
  issueNumber?: string | number | null;
  variant?: string | null;
  variant_name?: string | null;
  format?: string | null;
  title?: string | null;
  issue_title?: string | null;
  series?: string | null;
  series_name?: string | null;
}): boolean {
  const issueVal = record.issue_number !== undefined ? record.issue_number : record.issueNumber;
  const formattedIssue = formatIssueNumber(issueVal, { prefix: false });
  if (!formattedIssue) {
    return true;
  }
  const fieldsToCheck = [
    record.variant,
    record.variant_name,
    record.format,
    record.title,
    record.issue_title,
  ];
  return fieldsToCheck.some((val) => typeof val === "string" && COLLECTED_EDITION_REGEX.test(val));
}

export function displaySeries(series: string | null | undefined, issueNumber: string | null | undefined) {
  const cleanSeries = (series || "Unknown series").trim();
  const cleanIssue = formatIssueNumber(issueNumber, { prefix: false });
  if (!cleanIssue) return cleanSeries;
  const escapedIssue = cleanIssue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const suffix = new RegExp(`\\s+#${escapedIssue}$`, "i");
  return cleanSeries.replace(suffix, "");
}

export function displayIssue(issueNumber: string | null | undefined) {
  return formatIssueNumber(issueNumber);
}
