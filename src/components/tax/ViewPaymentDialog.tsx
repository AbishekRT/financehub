import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "./StatusBadge";
import type { Tables } from "@/integrations/supabase/types";

type Payment = Tables<"tax_payments">;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: Payment | null;
  creatorName?: string;
}

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <p className="text-sm font-medium text-muted-foreground">{label}</p>
    <p className="text-sm mt-0.5">{value || "—"}</p>
  </div>
);

const ViewPaymentDialog = ({ open, onOpenChange, payment, creatorName }: Props) => {
  if (!payment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Details</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2 pt-2">
          <Field label="Created By" value={creatorName} />
          <Field label="Invoice Date" value={payment.invoice_date ? format(new Date(payment.invoice_date), "dd MMM yyyy") : undefined} />
          <Field label="Company" value={payment.company} />
          <Field label="Entity" value={payment.entity} />
          <Field label="District" value={payment.district} />
          <Field label="Area Manager" value={payment.area_manager} />
          <Field label="Vendor Name" value={payment.vendor_name} />
          <Field label="Vendor Code" value={payment.vendor_code} />
          <Field label="Requested Amount" value={payment.requested_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} />
          <Field label="Approved Amount" value={payment.approved_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} />
          <Field label="Deducted Amount" value={(payment.deducted_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} />
          <Field label="Status" value={<StatusBadge status={payment.status} />} />
          <Field label="PayDD Case ID" value={payment.po_number} />
          <Field label="Cheque Number" value={payment.cheque_number} />
          <Field label="Remarks" value={payment.remarks} />
          <Field label="Entry Date" value={format(new Date(payment.entry_date), "dd MMM yyyy HH:mm")} />
          {payment.completed_date && (
            <Field label="Completed Date" value={format(new Date(payment.completed_date), "dd MMM yyyy HH:mm")} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewPaymentDialog;
