import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const styles: Record<string, string> = {
    "In Progress": "bg-status-progress/15 text-status-progress border-status-progress/30",
    Challenge: "bg-status-challenge/15 text-status-challenge border-status-challenge/30",
    Completed: "bg-status-completed/15 text-status-completed border-status-completed/30",
  };

  return (
    <Badge variant="outline" className={cn("font-medium", styles[status] || "")}>
      {status}
    </Badge>
  );
};

export default StatusBadge;
