import type {
  AnalyticsRow,
  AnalyticsFilters,
  SummaryData,
  StatusDistribution,
  VolumeOverTime,
} from "./analyticsTypes";

/* ------------------------------------------------------------------ */
/*  Status normalisation helpers                                       */
/* ------------------------------------------------------------------ */

function norm(s: string): string {
  return s.toLowerCase().trim();
}

const SENT_TO_REGION = "sent to region";
const CHEQUE_SENT = "check sent";      // as per requirement (alias for cheque sent)
const CHEQUE_SENT_ALT = "cheque sent";
const ACK_RECEIVED = "acknowledgement received";

function isRegionalPending(status: string): boolean {
  return norm(status) === SENT_TO_REGION;
}

function isCompleted(status: string): boolean {
  const n = norm(status);
  return n === CHEQUE_SENT || n === CHEQUE_SENT_ALT || n === ACK_RECEIVED;
}

function isProcessPending(status: string): boolean {
  return !isRegionalPending(status) && !isCompleted(status);
}

/* ------------------------------------------------------------------ */
/*  Filtering                                                          */
/* ------------------------------------------------------------------ */

export function applyFilters(
  rows: AnalyticsRow[],
  filters: AnalyticsFilters
): AnalyticsRow[] {
  return rows.filter((r) => {
    if (filters.year && String(r.year) !== filters.year) return false;
    if (filters.region && norm(r.region) !== norm(filters.region)) return false;
    if (filters.am && norm(r.am) !== norm(filters.am)) return false;
    if (filters.system && norm(r.system) !== norm(filters.system)) return false;
    return true;
  });
}

/* ------------------------------------------------------------------ */
/*  Summary data                                                       */
/* ------------------------------------------------------------------ */

export function computeSummary(rows: AnalyticsRow[]): SummaryData {
  // Total requests: count the rows that have a received date (non-null)
  // and display the count based on the Status column — i.e. count rows
  // that have a Received date AND a valid Status. Per requirement, we count
  // rows under "Received date" column. We include rows where receivedDate
  // is non-null or status is non-empty to be inclusive.
  const totalRequests = rows.filter(
    (r) => r.receivedDate !== null || r.status !== ""
  ).length;

  const regionalConfirmationPending = rows.filter((r) =>
    isRegionalPending(r.status)
  ).length;

  const completed = rows.filter((r) => isCompleted(r.status)).length;

  // Process pending: any status that is NOT regional pending and NOT completed
  const processPending = rows.filter((r) =>
    r.status !== "" && isProcessPending(r.status)
  ).length;

  const totalApprovedAmount = rows.reduce(
    (sum, r) => sum + (r.approvedAmount || 0),
    0
  );

  return {
    totalRequests,
    regionalConfirmationPending,
    processPending,
    completed,
    totalApprovedAmount,
  };
}

/* ------------------------------------------------------------------ */
/*  Status distribution (donut chart)                                  */
/* ------------------------------------------------------------------ */

const COLORS = {
  regional: "#f59e0b",   // amber
  process: "#ef4444",    // red
  completed: "#22c55e",  // green
};

export function computeStatusDistribution(
  rows: AnalyticsRow[]
): StatusDistribution[] {
  const regional = rows.filter((r) => isRegionalPending(r.status)).length;
  const completed = rows.filter((r) => isCompleted(r.status)).length;
  const process = rows.filter(
    (r) => r.status !== "" && isProcessPending(r.status)
  ).length;

  return [
    { name: "Regional Pending", value: regional, color: COLORS.regional },
    { name: "Process Pending", value: process, color: COLORS.process },
    { name: "Completed", value: completed, color: COLORS.completed },
  ];
}

/* ------------------------------------------------------------------ */
/*  Request volume over time (line chart)                              */
/* ------------------------------------------------------------------ */

export function computeVolumeOverTime(rows: AnalyticsRow[]): VolumeOverTime[] {
  const counts: Record<string, number> = {};

  for (const r of rows) {
    let label: string;
    if (r.receivedDate) {
      // Use month-year for finer granularity
      const d = new Date(r.receivedDate);
      const month = d.toLocaleString("default", { month: "short" });
      const year = d.getFullYear();
      label = `${month} ${year}`;
    } else if (r.year) {
      label = String(r.year);
    } else {
      continue; // skip rows without date/year info
    }

    counts[label] = (counts[label] || 0) + 1;
  }

  // Sort chronologically
  const entries = Object.entries(counts).map(([label, count]) => ({
    label,
    count,
    _sortKey: parseSortKey(label),
  }));

  entries.sort((a, b) => a._sortKey - b._sortKey);

  return entries.map(({ label, count }) => ({ label, count }));
}

function parseSortKey(label: string): number {
  // Try to parse "Mon YYYY" first
  const d = new Date(label);
  if (!isNaN(d.getTime())) return d.getTime();
  // Might just be a year
  const y = parseInt(label, 10);
  if (!isNaN(y)) return new Date(y, 0, 1).getTime();
  return 0;
}

/* ------------------------------------------------------------------ */
/*  Unique filter options                                              */
/* ------------------------------------------------------------------ */

export function getFilterOptions(rows: AnalyticsRow[]) {
  const years = [...new Set(rows.map((r) => String(r.year)).filter(Boolean))].sort();
  const regions = [...new Set(rows.map((r) => r.region).filter(Boolean))].sort();
  const ams = [...new Set(rows.map((r) => r.am).filter(Boolean))].sort();
  const systems = [...new Set(rows.map((r) => r.system).filter(Boolean))].sort();

  return { years, regions, ams, systems };
}
