/**
 * Types for the Analytics / Dashboard system.
 * Derived from the Excel columns the user uploads.
 */

export interface AnalyticsRow {
  processedBy: string;
  letterDate: string | null;
  receivedDate: Date | null;
  envelopDate: string | null;
  entityDistributor: string;
  vendorStatus: string;
  taxInvoiceNeeded: string;
  comment: string;
  status: string;
  region: string;
  district: string;
  am: string;
  year: string | number;
  system: string;
  acknowledgementSent: string;
  vendorCode: string;
  vendorName: string;
  requestedAmount: number;
  deduction: number;
  approvedAmount: number;
  requestedBroadCount: number;
  approvedBroadCount: number;
  remark: string;
  issues: string;
  chequeNumber: string;
  chequeSentTo: string;
  chequeSentDate: string | null;
  deductionLetter: string;
  receivedReceipt: string;
  budgetReleaseDate: string | null;
  poRaisedDate: string | null;
  poRequestId: string;
  poNumber: string;
  ses: string;
  pts: string;
}

export interface AnalyticsFilters {
  year: string;
  region: string;
  am: string;
  system: string;
}

export interface SummaryData {
  totalRequests: number;
  regionalConfirmationPending: number;
  processPending: number;
  completed: number;
  totalApprovedAmount: number;
}

export interface StatusDistribution {
  name: string;
  value: number;
  color: string;
}

export interface VolumeOverTime {
  label: string;
  count: number;
}
