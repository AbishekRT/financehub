import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import SummaryCards from "@/components/tax/SummaryCards";
import FiltersBar from "@/components/tax/FiltersBar";
import PaymentsTable from "@/components/tax/PaymentsTable";
import PaymentFormDialog from "@/components/tax/PaymentFormDialog";
import { exportToExcel, exportToPdf } from "@/lib/exportUtils";
import type { Tables } from "@/integrations/supabase/types";

type Payment = Tables<"tax_payments">;

const Index = () => {
  const { user, signOut } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [saving, setSaving] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [page, setPage] = useState(1);

  const fetchPayments = async () => {
    const { data, error } = await supabase
      .from("tax_payments")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Failed to load records");
    } else {
      setPayments(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filtered = useMemo(() => {
    let result = payments;
    if (statusFilter.length > 0) {
      result = result.filter((p) => statusFilter.includes(p.status));
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          (p.vendor_name && p.vendor_name.toLowerCase().includes(q)) ||
          (p.vendor_code && p.vendor_code.toLowerCase().includes(q))
      );
    }
    if (dateRange.from) {
      result = result.filter((p) => {
        if (!p.invoice_date) return false;
        const d = new Date(p.invoice_date);
        if (dateRange.from && d < dateRange.from) return false;
        if (dateRange.to && d > dateRange.to) return false;
        return true;
      });
    }
    return result;
  }, [payments, statusFilter, search, dateRange]);

  const handleSubmit = async (data: any) => {
    if (!user) return;
    setSaving(true);

    const payload = {
      user_id: user.id,
      invoice_date: data.invoice_date ? data.invoice_date.toISOString().split("T")[0] : null,
      company: data.company,
      entity: data.entity || null,
      district: data.district || null,
      area_manager: data.area_manager || null,
      vendor_name: data.vendor_name || null,
      vendor_code: data.vendor_code || null,
      requested_amount: data.requested_amount,
      approved_amount: data.approved_amount,
      status: data.status,
      cheque_number: data.cheque_number || null,
      po_number: data.po_number || null,
      remarks: data.remarks || null,
    };

    if (editingPayment) {
      const { error } = await supabase
        .from("tax_payments")
        .update(payload)
        .eq("id", editingPayment.id);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Record updated");
        setFormOpen(false);
        setEditingPayment(null);
        fetchPayments();
      }
    } else {
      const { error } = await supabase.from("tax_payments").insert(payload);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Record added");
        setFormOpen(false);
        fetchPayments();
      }
    }
    setSaving(false);
  };

  const handleRowClick = (payment: Payment) => {
    setEditingPayment(payment);
    setFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingPayment(null);
    setFormOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/favicon.ico" alt="BoardPay Logo" className="h-10 w-5" />
            <h1 className="text-xl font-bold tracking-tight">Tax Payment Tracker</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="gap-2 text-muted-foreground">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Summary */}
        <SummaryCards payments={filtered} />

        {/* Filters */}
        <FiltersBar
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          search={search}
          onSearchChange={(s) => { setSearch(s); setPage(1); }}
          dateRange={dateRange}
          onDateRangeChange={(r) => { setDateRange(r); setPage(1); }}
          onAddNew={handleAddNew}
          onExportExcel={() => exportToExcel(filtered)}
          onExportPdf={() => exportToPdf(filtered)}
        />

        {/* Table */}
        <PaymentsTable
          payments={filtered}
          onRowClick={handleRowClick}
          page={page}
          pageSize={20}
          onPageChange={setPage}
        />
      </main>

      {/* Form Dialog */}
      <PaymentFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingPayment(null);
        }}
        onSubmit={handleSubmit}
        defaultValues={editingPayment}
        loading={saving}
      />
    </div>
  );
};

export default Index;
