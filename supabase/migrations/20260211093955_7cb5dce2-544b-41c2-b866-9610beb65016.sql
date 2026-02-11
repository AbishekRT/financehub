
-- Make district nullable in area_managers since it's no longer linked
ALTER TABLE public.area_managers ALTER COLUMN district DROP NOT NULL;
ALTER TABLE public.area_managers ALTER COLUMN district SET DEFAULT NULL;
