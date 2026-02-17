import {
  FileText,
  Clock,
  Loader2,
  CheckCircle2,
  IndianRupee,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { SummaryData } from "@/lib/analyticsTypes";

interface AnalyticsSummaryCardsProps {
  data: SummaryData;
}

const cards = [
  {
    key: "totalRequests" as const,
    label: "Total Requests",
    icon: FileText,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    format: (v: number) => v.toLocaleString("en-IN"),
  },
  {
    key: "regionalConfirmationPending" as const,
    label: "Regional Confirmation Pending",
    icon: Clock,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    format: (v: number) => v.toLocaleString("en-IN"),
  },
  {
    key: "processPending" as const,
    label: "Process Pending",
    icon: Loader2,
    color: "text-red-600",
    bgColor: "bg-red-50",
    format: (v: number) => v.toLocaleString("en-IN"),
  },
  {
    key: "completed" as const,
    label: "Completed",
    icon: CheckCircle2,
    color: "text-green-600",
    bgColor: "bg-green-50",
    format: (v: number) => v.toLocaleString("en-IN"),
  },
  {
    key: "totalApprovedAmount" as const,
    label: "Total Approved Amount",
    icon: IndianRupee,
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    format: (v: number) =>
      `₹ ${v.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
  },
];

export default function AnalyticsSummaryCards({
  data,
}: AnalyticsSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.key} className="shadow-sm border">
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`rounded-lg p-2.5 ${c.bgColor}`}>
                <Icon className={`h-5 w-5 ${c.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground truncate">
                  {c.label}
                </p>
                <p className="text-lg font-bold truncate">{c.format(data[c.key])}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
