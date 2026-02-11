
-- Create area_managers table with company-specific data
CREATE TABLE public.area_managers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company TEXT NOT NULL,
  area_manager_name TEXT NOT NULL,
  district TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(company, area_manager_name)
);

-- Enable RLS
ALTER TABLE public.area_managers ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read
CREATE POLICY "All authenticated users can view area managers"
  ON public.area_managers FOR SELECT
  TO authenticated
  USING (true);

-- Seed Dialog area managers
INSERT INTO public.area_managers (company, area_manager_name, district) VALUES
  ('Dialog', 'Lahiru Perera', 'Colombo'),
  ('Dialog', 'Nimal Silva', 'Gampaha'),
  ('Dialog', 'Kumara Jayasena', 'Kandy'),
  ('Dialog', 'Saman Wijesinghe', 'Galle'),
  ('Dialog', 'Ruwan Fernando', 'Kurunegala'),
  ('Dialog', 'Kasun Bandara', 'Matara'),
  ('Dialog', 'Thilina Rathnayake', 'Kalutara'),
  ('Dialog', 'Chaminda Peris', 'Ratnapura'),
  ('Dialog', 'Asela Gunawardena', 'Badulla'),
  ('Dialog', 'Priyantha De Silva', 'Anuradhapura'),
  ('Airtel', 'Kamal Hettiarachchi', 'Colombo'),
  ('Airtel', 'Dinesh Rajapaksha', 'Gampaha'),
  ('Airtel', 'Nuwan Pradeep', 'Kandy'),
  ('Airtel', 'Sajith Kumara', 'Galle'),
  ('Airtel', 'Mahesh Abeysekara', 'Kurunegala');
