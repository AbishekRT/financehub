
-- Create tax_payments table
CREATE TABLE public.tax_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  invoice_date DATE,
  company TEXT NOT NULL DEFAULT 'Dialog',
  entity TEXT,
  district TEXT,
  area_manager TEXT,
  vendor_name TEXT,
  vendor_code TEXT,
  requested_amount NUMERIC NOT NULL DEFAULT 0,
  approved_amount NUMERIC NOT NULL DEFAULT 0,
  deducted_amount NUMERIC GENERATED ALWAYS AS (requested_amount - approved_amount) STORED,
  status TEXT NOT NULL DEFAULT 'In Progress' CHECK (status IN ('In Progress', 'Challenge', 'Completed')),
  status_change_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_date TIMESTAMP WITH TIME ZONE,
  cheque_number TEXT,
  po_number TEXT,
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tax_payments ENABLE ROW LEVEL SECURITY;

-- RLS policies: authenticated users can CRUD their own records
CREATE POLICY "Users can view their own tax payments"
  ON public.tax_payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tax payments"
  ON public.tax_payments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tax payments"
  ON public.tax_payments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tax payments"
  ON public.tax_payments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_tax_payments_updated_at
  BEFORE UPDATE ON public.tax_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-set status_change_date and completed_date
CREATE OR REPLACE FUNCTION public.handle_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    NEW.status_change_date = now();
    IF NEW.status = 'Completed' THEN
      NEW.completed_date = now();
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER handle_tax_payment_status_change
  BEFORE UPDATE ON public.tax_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_status_change();

-- Validation trigger: approved_amount <= requested_amount
CREATE OR REPLACE FUNCTION public.validate_tax_payment()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.approved_amount > NEW.requested_amount THEN
    RAISE EXCEPTION 'Approved amount cannot exceed requested amount';
  END IF;
  IF NEW.status = 'Completed' AND (NEW.cheque_number IS NULL OR NEW.cheque_number = '') THEN
    RAISE EXCEPTION 'Cheque number is required when status is Completed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER validate_tax_payment_trigger
  BEFORE INSERT OR UPDATE ON public.tax_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_tax_payment();
