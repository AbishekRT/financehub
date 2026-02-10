import { Card, CardContent } from "@/components/ui/card";
import { FileText, CheckCircle, DollarSign } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

interface SummaryCardsProps {
  payments: Tables<"tax_payments">[];
}

const SummaryCards = ({ payments }: SummaryCardsProps) => {
  const totalEntries = payments.length;
  const completedEntries = payments.filter((p) => p.status === "Completed").length;
  const totalApproved = payments.reduce((sum, p) => sum + (p.approved_amount || 0), 0);

  const cards = [
    {
      title: "Total Entries",
      value: totalEntries.toLocaleString(),
      icon: FileText,
      color: "text-primary",
      bg: "bg-accent",
    },
    {
      title: "Completed Entries",
      value: completedEntries.toLocaleString(),
      icon: CheckCircle,
      color: "text-status-completed",
      bg: "bg-status-completed/10",
    },
    {
      title: "Total Approved",
      value: `Rs ${totalApproved.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: "text-primary",
      bg: "bg-accent",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.title} className="border-none shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className={`rounded-lg p-3 ${card.bg}`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SummaryCards;
