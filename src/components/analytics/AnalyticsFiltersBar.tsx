import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import type { AnalyticsFilters } from "@/lib/analyticsTypes";

interface AnalyticsFiltersBarProps {
  filters: AnalyticsFilters;
  onChange: (filters: AnalyticsFilters) => void;
  options: {
    years: string[];
    regions: string[];
    ams: string[];
    systems: string[];
  };
}

export default function AnalyticsFiltersBar({
  filters,
  onChange,
  options,
}: AnalyticsFiltersBarProps) {
  const update = (key: keyof AnalyticsFilters, value: string) => {
    onChange({ ...filters, [key]: value === "__all__" ? "" : value });
  };

  const hasAnyFilter = !!(
    filters.year ||
    filters.region ||
    filters.am ||
    filters.system
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Year */}
      <div className="min-w-[140px]">
        <Select
          value={filters.year || "__all__"}
          onValueChange={(v) => update("year", v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Years</SelectItem>
            {options.years.map((y) => (
              <SelectItem key={y} value={y}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Region */}
      <div className="min-w-[160px]">
        <Select
          value={filters.region || "__all__"}
          onValueChange={(v) => update("region", v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="Region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Regions</SelectItem>
            {options.regions.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* AM */}
      <div className="min-w-[160px]">
        <Select
          value={filters.am || "__all__"}
          onValueChange={(v) => update("am", v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="AM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All AMs</SelectItem>
            {options.ams.map((a) => (
              <SelectItem key={a} value={a}>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* System */}
      <div className="min-w-[160px]">
        <Select
          value={filters.system || "__all__"}
          onValueChange={(v) => update("system", v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="System" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Systems</SelectItem>
            {options.systems.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasAnyFilter && (
        <Button
          variant="ghost"
          size="sm"
          className="h-9 text-sm text-muted-foreground"
          onClick={() =>
            onChange({ year: "", region: "", am: "", system: "" })
          }
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1" />
          Reset
        </Button>
      )}
    </div>
  );
}
