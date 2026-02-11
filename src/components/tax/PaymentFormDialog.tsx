import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

interface AreaManager {
  id: string;
  company: string;
  area_manager_name: string;
  district: string;
}

const schema = z
  .object({
    invoice_date: z.date().optional(),
    company: z.string().min(1, "Company is required"),
    entity: z.string().optional(),
    district: z.string().optional(),
    area_manager: z.string().optional(),
    vendor_name: z.string().optional(),
    vendor_code: z.string().optional(),
    requested_amount: z.coerce.number().min(0, "Must be ≥ 0"),
    approved_amount: z.coerce.number().min(0, "Must be ≥ 0"),
    status: z.enum(["In Progress", "Challenge", "Completed"]),
    cheque_number: z.string().optional(),
    po_number: z.string().optional(),
    remarks: z.string().optional(),
  })
  .refine((d) => d.approved_amount <= d.requested_amount, {
    message: "Approved amount cannot exceed requested amount",
    path: ["approved_amount"],
  })
  .refine((d) => d.status !== "Completed" || (d.cheque_number && d.cheque_number.length > 0), {
    message: "Cheque number is required when Completed",
    path: ["cheque_number"],
  })
  .refine((d) => d.status !== "Completed" || (d.po_number && d.po_number.length > 0), {
    message: "PayDD Case ID is required when Completed",
    path: ["po_number"],
  });

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FormValues) => void;
  defaultValues?: Tables<"tax_payments"> | null;
  loading?: boolean;
}

const PaymentFormDialog = ({ open, onOpenChange, onSubmit, defaultValues, loading }: Props) => {
  const [areaManagers, setAreaManagers] = useState<AreaManager[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      company: "Dialog",
      status: "In Progress",
      requested_amount: 0,
      approved_amount: 0,
    },
  });

  const status = form.watch("status");
  const company = form.watch("company");
  const requested = form.watch("requested_amount");
  const approved = form.watch("approved_amount");
  const deducted = (requested || 0) - (approved || 0);

  // Fetch area managers
  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("area_managers").select("*").order("area_manager_name");
      if (data) setAreaManagers(data as AreaManager[]);
    };
    fetch();
  }, []);

  // Filter area managers by selected company
  const filteredManagers = areaManagers.filter((am) => am.company === company);

  const SRI_LANKA_DISTRICTS = [
    "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo",
    "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara",
    "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar",
    "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
    "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya",
  ];

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        invoice_date: defaultValues.invoice_date ? new Date(defaultValues.invoice_date) : undefined,
        company: defaultValues.company,
        entity: defaultValues.entity || "",
        district: defaultValues.district || "",
        area_manager: defaultValues.area_manager || "",
        vendor_name: defaultValues.vendor_name || "",
        vendor_code: defaultValues.vendor_code || "",
        requested_amount: defaultValues.requested_amount,
        approved_amount: defaultValues.approved_amount,
        status: defaultValues.status as FormValues["status"],
        cheque_number: defaultValues.cheque_number || "",
        po_number: defaultValues.po_number || "",
        remarks: defaultValues.remarks || "",
      });
    } else {
      form.reset({
        company: "Dialog",
        status: "In Progress",
        requested_amount: 0,
        approved_amount: 0,
      });
    }
  }, [defaultValues, open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{defaultValues ? "Edit Record" : "Add New Record"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Invoice Date */}
              <FormField
                control={form.control}
                name="invoice_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Invoice Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus className="p-3 pointer-events-auto" />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Company */}
              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company *</FormLabel>
                    <Select onValueChange={(val) => {
                      field.onChange(val);
                      // Reset area manager and district when company changes
                      form.setValue("area_manager", "");
                      form.setValue("district", "");
                    }} value={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Dialog">Dialog</SelectItem>
                        <SelectItem value="Airtel">Airtel</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField control={form.control} name="entity" render={({ field }) => (
                <FormItem><FormLabel>Entity</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              {/* Area Manager dropdown */}
              <FormField
                control={form.control}
                name="area_manager"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Area Manager</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select area manager" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredManagers.map((am) => (
                          <SelectItem key={am.id} value={am.area_manager_name}>
                            {am.area_manager_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* District dropdown */}
              <FormField control={form.control} name="district" render={({ field }) => (
                <FormItem>
                  <FormLabel>District</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SRI_LANKA_DISTRICTS.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="vendor_name" render={({ field }) => (
                <FormItem><FormLabel>Vendor Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              <FormField control={form.control} name="vendor_code" render={({ field }) => (
                <FormItem><FormLabel>Vendor Code</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              <FormField control={form.control} name="requested_amount" render={({ field }) => (
                <FormItem><FormLabel>Requested Amount *</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              <FormField control={form.control} name="approved_amount" render={({ field }) => (
                <FormItem><FormLabel>Approved Amount *</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              <div className="space-y-2">
                <label className="text-sm font-medium">Deducted Amount</label>
                <Input value={deducted.toFixed(2)} readOnly className="bg-muted" />
              </div>

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Challenge">Challenge</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* PayDD Case ID */}
              <FormField control={form.control} name="po_number" render={({ field }) => (
                <FormItem>
                  <FormLabel>PayDD Case ID {status === "Completed" ? "*" : ""}</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Cheque Number - only when Completed */}
              {status === "Completed" && (
                <FormField control={form.control} name="cheque_number" render={({ field }) => (
                  <FormItem><FormLabel>Cheque Number *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              )}
            </div>

            <FormField control={form.control} name="remarks" render={({ field }) => (
              <FormItem><FormLabel>Remarks / Comments</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
            )} />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Record"}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentFormDialog;
