import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import SummaryCards from "@/components/tax/SummaryCards";
import FiltersBar from "@/components/tax/FiltersBar";
import PaymentsTable from "@/components/tax/PaymentsTable";
import PaymentFormDialog from "@/components/tax/PaymentFormDialog";
import ViewPaymentDialog from "@/components/tax/ViewPaymentDialog";
import { exportToExcel, exportToPdf } from "@/lib/exportUtils";
import type { Tables } from "@/integrations/supabase/types";

type Payment = Tables<"tax_payments">;

const Index = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [viewingPayment, setViewingPayment] = useState<Payment | null>(null);
  const [saving, setSaving] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [workFilter, setWorkFilter] = useState<"all" | "my">("all");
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

  const fetchProfiles = async () => {
    const { data } = await supabase.from("profiles").select("id, display_name");
    if (data) {
      const map: Record<string, string> = {};
      data.forEach((p) => { map[p.id] = p.display_name || "Unknown"; });
      setProfiles(map);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchProfiles();
  }, []);

  const filtered = useMemo(() => {
    let result = payments;
    if (workFilter === "my" && user) {
      result = result.filter((p) => p.user_id === user.id);
    }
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
  }, [payments, statusFilter, search, dateRange, workFilter, user]);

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

  const handleDelete = async (payment: Payment) => {
    const { error } = await supabase.from("tax_payments").delete().eq("id", payment.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Record deleted");
      fetchPayments();
    }
  };

  const handleAddNew = () => {
    setEditingPayment(null);
    setFormOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6">
      <SummaryCards payments={filtered} />

      <FiltersBar
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        search={search}
        onSearchChange={(s) => { setSearch(s); setPage(1); }}
        dateRange={dateRange}
        onDateRangeChange={(r) => { setDateRange(r); setPage(1); }}
        onAddNew={handleAddNew}
        onExportExcel={() => exportToExcel(filtered)}
        onExportPdf={() => exportToPdf(filtered, payments, dateRange)}
        workFilter={workFilter}
        onWorkFilterChange={(w) => { setWorkFilter(w); setPage(1); }}
      />

      <PaymentsTable
        payments={filtered}
        page={page}
        pageSize={20}
        onPageChange={setPage}
        currentUserId={user?.id}
        profiles={profiles}
        onView={(p) => setViewingPayment(p)}
        onEdit={(p) => { setEditingPayment(p); setFormOpen(true); }}
        onDelete={handleDelete}
      />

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

      <ViewPaymentDialog
        open={!!viewingPayment}
        onOpenChange={(open) => { if (!open) setViewingPayment(null); }}
        payment={viewingPayment}
        creatorName={viewingPayment ? profiles[viewingPayment.user_id] : undefined}
      />
    </div>
  );
};

export default Index;
