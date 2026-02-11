import { format } from "date-fns";
import { CalendarIcon, Search, Plus, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

interface FiltersBarProps {
  statusFilter: string[];
  onStatusFilterChange: (statuses: string[]) => void;
  search: string;
  onSearchChange: (s: string) => void;
  dateRange: { from?: Date; to?: Date };
  onDateRangeChange: (range: { from?: Date; to?: Date }) => void;
  onAddNew: () => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
  workFilter: "all" | "my";
  onWorkFilterChange: (filter: "all" | "my") => void;
}

const statuses = ["In Progress", "Challenge", "Completed"];
const statusColors: Record<string, string> = {
  "In Progress": "bg-status-progress",
  Challenge: "bg-status-challenge",
  Completed: "bg-status-completed",
};

const FiltersBar = ({
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  onAddNew,
  onExportExcel,
  onExportPdf,
  workFilter,
  onWorkFilterChange,
}: FiltersBarProps) => {
  const toggleStatus = (s: string) => {
    if (statusFilter.includes(s)) {
      onStatusFilterChange(statusFilter.filter((x) => x !== s));
    } else {
      onStatusFilterChange([...statusFilter, s]);
    }
  };

  return (
    <div className="space-y-3">
      {/* Work filter toggle */}
      <div className="flex gap-1">
        <Button
          variant={workFilter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => onWorkFilterChange("all")}
        >
          All Work
        </Button>
        <Button
          variant={workFilter === "my" ? "default" : "outline"}
          size="sm"
          onClick={() => onWorkFilterChange("my")}
        >
          My Work
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter buttons */}
        <div className="flex gap-1.5">
          {statuses.map((s) => (
            <Button
              key={s}
              variant={statusFilter.includes(s) ? "default" : "outline"}
              size="sm"
              onClick={() => toggleStatus(s)}
              className="gap-1.5"
            >
              <span className={cn("h-2 w-2 rounded-full", statusColors[s])} />
              {s}
            </Button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search vendor name or code..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Date range picker */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <CalendarIcon className="h-4 w-4" />
              {dateRange.from ? (
                dateRange.to ? (
                  <>{format(dateRange.from, "dd MMM")} – {format(dateRange.to, "dd MMM yyyy")}</>
                ) : (
                  format(dateRange.from, "dd MMM yyyy")
                )
              ) : (
                "Select week"
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="range"
              selected={dateRange as any}
              onSelect={(range: any) => onDateRangeChange(range || {})}
              numberOfMonths={2}
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>

        {/* Actions */}
        <Button size="sm" onClick={onAddNew} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add Record
        </Button>
        <Button variant="outline" size="sm" onClick={onExportExcel} className="gap-1.5">
          <FileSpreadsheet className="h-4 w-4" /> Excel
        </Button>
        <Button variant="outline" size="sm" onClick={onExportPdf} className="gap-1.5">
          <FileText className="h-4 w-4" /> PDF
        </Button>
      </div>
    </div>
  );
};

export default FiltersBar;
