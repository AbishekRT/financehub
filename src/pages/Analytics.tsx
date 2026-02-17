import { useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";

import type { AnalyticsRow, AnalyticsFilters } from "@/lib/analyticsTypes";
import {
  applyFilters,
  computeSummary,
  computeStatusDistribution,
  computeVolumeOverTime,
  getFilterOptions,
} from "@/lib/analyticsCalculations";
import { exportAnalyticsPdf } from "@/lib/exportAnalyticsPdf";

import ExcelImportButton from "@/components/analytics/ExcelImportButton";
import AnalyticsSummaryCards from "@/components/analytics/AnalyticsSummaryCards";
import AnalyticsFiltersBar from "@/components/analytics/AnalyticsFiltersBar";
import StatusDonutChart from "@/components/analytics/StatusDonutChart";
import VolumeLineChart from "@/components/analytics/VolumeLineChart";

export default function Analytics() {
  const [rows, setRows] = useState<AnalyticsRow[]>([]);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    year: "",
    region: "",
    am: "",
    system: "",
  });
  const dashboardRef = useRef<HTMLDivElement>(null);

  // Derive filter options from ALL rows (unfiltered)
  const filterOptions = useMemo(() => getFilterOptions(rows), [rows]);

  // Filtered data
  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters]);
  const summary = useMemo(() => computeSummary(filtered), [filtered]);
  const statusDist = useMemo(
    () => computeStatusDistribution(filtered),
    [filtered]
  );
  const volume = useMemo(() => computeVolumeOverTime(filtered), [filtered]);

  const handleExportPdf = async () => {
    try {
      await exportAnalyticsPdf(summary, statusDist, volume, dashboardRef.current);
      toast.success("PDF exported successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to export PDF");
    }
  };

  const hasData = rows.length > 0;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            Import an Excel sheet to generate dashboard insights and charts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <ExcelImportButton onImport={setRows} />
          {hasData && (
            <Button
              variant="default"
              size="sm"
              className="h-9"
              onClick={handleExportPdf}
            >
              <FileDown className="h-4 w-4 mr-1.5" />
              Export PDF
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {!hasData ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="rounded-full bg-muted p-6 mb-4">
            <FileDown className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No data loaded</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Click <strong>Import Excel</strong> to upload your data file. The
            dashboard will be generated automatically.
          </p>
        </div>
      ) : (
        <div ref={dashboardRef} className="space-y-6">
          {/* Filters */}
          <AnalyticsFiltersBar
            filters={filters}
            onChange={setFilters}
            options={filterOptions}
          />

          {/* Summary tabs */}
          <AnalyticsSummaryCards data={summary} />

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StatusDonutChart data={statusDist} />
            <VolumeLineChart data={volume} />
          </div>
        </div>
      )}
    </div>
  );
}
