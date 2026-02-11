import { useState } from "react";
import { format } from "date-fns";
import { ArrowUpDown, Eye, Pencil, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import StatusBadge from "./StatusBadge";
import type { Tables } from "@/integrations/supabase/types";

type Payment = Tables<"tax_payments">;
type SortKey = "invoice_date" | "company" | "vendor_name" | "vendor_code" | "requested_amount" | "approved_amount" | "deducted_amount" | "status" | "po_number";

interface Props {
  payments: Payment[];
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  currentUserId?: string;
  profiles: Record<string, string>;
  onView: (payment: Payment) => void;
  onEdit: (payment: Payment) => void;
  onDelete: (payment: Payment) => void;
}

const PaymentsTable = ({ payments, page, pageSize, onPageChange, currentUserId, profiles, onView, onEdit, onDelete }: Props) => {
  const [sortKey, setSortKey] = useState<SortKey>("invoice_date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sorted = [...payments].sort((a, b) => {
    const av = a[sortKey] ?? "";
    const bv = b[sortKey] ?? "";
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    return sortDir === "asc" ? cmp : -cmp;
  });

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const SortHeader = ({ label, field }: { label: string; field: SortKey }) => (
    <Button variant="ghost" size="sm" className="-ml-3 h-8 font-medium" onClick={() => handleSort(field)}>
      {label}
      <ArrowUpDown className="ml-1 h-3.5 w-3.5" />
    </Button>
  );

  return (
    <div>
      <div className="rounded-lg border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Created By</TableHead>
              <TableHead><SortHeader label="Invoice Date" field="invoice_date" /></TableHead>
              <TableHead><SortHeader label="Company" field="company" /></TableHead>
              <TableHead><SortHeader label="Vendor" field="vendor_name" /></TableHead>
              <TableHead><SortHeader label="Code" field="vendor_code" /></TableHead>
              <TableHead className="text-right"><SortHeader label="Requested" field="requested_amount" /></TableHead>
              <TableHead className="text-right"><SortHeader label="Approved" field="approved_amount" /></TableHead>
              <TableHead className="text-right"><SortHeader label="Deducted" field="deducted_amount" /></TableHead>
              <TableHead><SortHeader label="Status" field="status" /></TableHead>
              <TableHead><SortHeader label="PayDD Case ID" field="po_number" /></TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="h-24 text-center text-muted-foreground">
                  No records found
                </TableCell>
              </TableRow>
            ) : (
              paged.map((p) => {
                const isOwner = currentUserId === p.user_id;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{profiles[p.user_id] || "Unknown"}</TableCell>
                    <TableCell>{p.invoice_date ? format(new Date(p.invoice_date), "dd MMM yyyy") : "—"}</TableCell>
                    <TableCell>{p.company}</TableCell>
                    <TableCell>{p.vendor_name || "—"}</TableCell>
                    <TableCell>{p.vendor_code || "—"}</TableCell>
                    <TableCell className="text-right font-medium">{p.requested_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell className="text-right font-medium">{p.approved_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell className="text-right font-medium">{(p.deducted_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell>{p.po_number || "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onView(p)} title="View">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {isOwner && (
                          <>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(p)} title="Edit">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Record</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete this tax payment record.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => onDelete(p)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 pt-4">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}
          </p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentsTable;
