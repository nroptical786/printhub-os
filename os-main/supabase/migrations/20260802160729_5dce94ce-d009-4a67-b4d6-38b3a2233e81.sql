-- ROLES
CREATE TYPE public.app_role AS ENUM ('admin', 'operator', 'customer');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  shop_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "user_roles_select_own" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "user_roles_admin_write" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- SHOPS
CREATE TABLE public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  pin TEXT NOT NULL UNIQUE,
  owner TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  area TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT 'starter',
  state TEXT NOT NULL DEFAULT 'active',
  estimated_minutes INT NOT NULL DEFAULT 10,
  jobs_today INT NOT NULL DEFAULT 0,
  revenue_month NUMERIC NOT NULL DEFAULT 0,
  printers INT NOT NULL DEFAULT 0,
  renews_on DATE,
  joined_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shops TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shops TO authenticated;
GRANT ALL ON public.shops TO service_role;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_shop_operator(_user_id UUID, _shop_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'operator' AND (shop_id = _shop_id OR shop_id IS NULL)
  )
$$;

CREATE POLICY "shops_public_read" ON public.shops FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "shops_admin_write" ON public.shops FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- PRINTERS
CREATE TABLE public.printers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'idle',
  paper_level INT NOT NULL DEFAULT 100,
  toner_level INT NOT NULL DEFAULT 100,
  supports_color BOOLEAN NOT NULL DEFAULT false,
  queued INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.printers TO authenticated;
GRANT ALL ON public.printers TO service_role;
ALTER TABLE public.printers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "printers_staff_read" ON public.printers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id));
CREATE POLICY "printers_staff_write" ON public.printers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id)) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id));

-- JOBS
CREATE TABLE public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  job_number TEXT NOT NULL,
  token TEXT NOT NULL,
  customer_name TEXT NOT NULL DEFAULT 'Walk-in',
  customer_phone TEXT NOT NULL DEFAULT '',
  file_names TEXT[] NOT NULL DEFAULT '{}',
  pages INT NOT NULL DEFAULT 1,
  copies INT NOT NULL DEFAULT 1,
  color_mode TEXT NOT NULL DEFAULT 'bw',
  paper_size TEXT NOT NULL DEFAULT 'A4',
  sides TEXT NOT NULL DEFAULT 'single',
  total NUMERIC NOT NULL DEFAULT 0,
  paid BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'queued',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.jobs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT ALL ON public.jobs TO service_role;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "jobs_public_create" ON public.jobs FOR INSERT TO anon, authenticated WITH CHECK (status = 'queued');
CREATE POLICY "jobs_staff_read" ON public.jobs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id));
CREATE POLICY "jobs_staff_update" ON public.jobs FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id)) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id));
CREATE POLICY "jobs_staff_delete" ON public.jobs FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), shop_id));

-- timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER jobs_updated_at BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- new user handling
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'phone')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer') ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SEED
INSERT INTO public.shops (id, name, pin, owner, city, area, plan, state, estimated_minutes, jobs_today, revenue_month, printers, renews_on, joined_on) VALUES
 ('11111111-1111-4111-8111-111111111111','Ibrahim Digital Services','1234','Ibrahim Khan','Kurnool','Kurnool Main Road','growth','active',8,34,48250,3,'2026-08-18','2025-03-02'),
 ('22222222-2222-4222-8222-222222222222','Sri Sai Xerox & Meeseva','4321','Lakshmi Prasad','Nandyal','Nandyal Bus Stand','starter','active',12,18,15980,1,'2026-08-09','2025-07-21'),
 ('33333333-3333-4333-8333-333333333333','City Print Centre','7788','Vikram Rao','Hyderabad','Hyderabad Ameerpet','enterprise','active',6,96,187400,8,'2026-08-28','2024-11-14'),
 ('44444444-4444-4444-8444-444444444444','Gayathri Net Centre','5566','Sudha Reddy','Tirupati','Tirupati Temple Road','starter','trial',10,6,2100,1,'2026-08-05','2026-07-22'),
 ('55555555-5555-4555-8555-555555555555','Balaji Stationery & Print','9090','Naresh Babu','Vijayawada','Vijayawada Benz Circle','growth','suspended',10,0,0,2,'2026-07-11','2025-01-30');

INSERT INTO public.printers (shop_id, name, model, state, paper_level, toner_level, supports_color, queued) VALUES
 ('11111111-1111-4111-8111-111111111111','Front Desk Mono','HP LaserJet M436n','printing',62,38,false,2),
 ('11111111-1111-4111-8111-111111111111','Colour Station','Canon imageRUNNER C3226','idle',84,71,true,0),
 ('11111111-1111-4111-8111-111111111111','Back Office Mono','Brother HL-L6400DW','offline',18,55,false,0);

INSERT INTO public.jobs (shop_id, job_number, token, customer_name, customer_phone, file_names, pages, copies, color_mode, paper_size, sides, total, paid, status, notes, created_at) VALUES
 ('11111111-1111-4111-8111-111111111111','SO-482910','T-12','Ravi Teja','+91 98490 11223','{"semester-notes.pdf","cover.jpg"}',42,2,'bw','A4','double',214.5,false,'queued','Staple top-left please', now() - interval '3 minutes'),
 ('11111111-1111-4111-8111-111111111111','SO-482911','T-13','Anjali Rao','+91 90000 55117','{"passport-photos.png"}',1,6,'color','A4','single',68,true,'accepted',NULL, now() - interval '9 minutes'),
 ('11111111-1111-4111-8111-111111111111','SO-482912','T-14','Mohammed Faiz','+91 93910 77410','{"gst-returns.pdf"}',18,1,'bw','Legal','single',46.2,true,'printing',NULL, now() - interval '16 minutes'),
 ('11111111-1111-4111-8111-111111111111','SO-482905','T-09','Sneha K','+91 88860 32109','{"project-report.docx"}',64,1,'color','A4','double',612.4,true,'completed',NULL, now() - interval '74 minutes');