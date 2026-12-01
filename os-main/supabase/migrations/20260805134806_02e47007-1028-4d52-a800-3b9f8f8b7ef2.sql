CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION private.is_shop_operator(_user_id uuid, _shop_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'operator' AND shop_id = _shop_id
  );
$$;

REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_shop_operator(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_shop_operator(uuid, uuid) TO authenticated, service_role;

-- Repoint every policy to the private helpers
DROP POLICY IF EXISTS jobs_staff_read ON public.jobs;
CREATE POLICY jobs_staff_read ON public.jobs FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id));

DROP POLICY IF EXISTS jobs_staff_update ON public.jobs;
CREATE POLICY jobs_staff_update ON public.jobs FOR UPDATE TO authenticated
USING (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id))
WITH CHECK (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id));

DROP POLICY IF EXISTS jobs_staff_delete ON public.jobs;
CREATE POLICY jobs_staff_delete ON public.jobs FOR DELETE TO authenticated
USING (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id));

DROP POLICY IF EXISTS printers_staff_read ON public.printers;
CREATE POLICY printers_staff_read ON public.printers FOR SELECT TO authenticated
USING (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id));

DROP POLICY IF EXISTS printers_staff_write ON public.printers;
CREATE POLICY printers_staff_write ON public.printers FOR ALL TO authenticated
USING (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id))
WITH CHECK (private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), shop_id));

DROP POLICY IF EXISTS shops_admin_write ON public.shops;
CREATE POLICY shops_admin_write ON public.shops FOR ALL TO authenticated
USING (private.has_role(auth.uid(), 'admin'))
WITH CHECK (private.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS user_roles_admin_write ON public.user_roles;
CREATE POLICY user_roles_admin_write ON public.user_roles FOR ALL TO authenticated
USING (private.has_role(auth.uid(), 'admin'))
WITH CHECK (private.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS user_roles_select_own ON public.user_roles;
CREATE POLICY user_roles_select_own ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid() OR private.has_role(auth.uid(), 'admin'));

-- Job submission guard now uses the private helpers
CREATE OR REPLACE FUNCTION public.enforce_job_submission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_min numeric;
  v_per_page numeric;
  v_paper numeric;
  v_sheets integer;
  v_printing numeric;
  v_subtotal numeric;
  v_is_staff boolean := false;
BEGIN
  IF auth.uid() IS NOT NULL THEN
    v_is_staff := private.has_role(auth.uid(), 'admin') OR private.is_shop_operator(auth.uid(), NEW.shop_id);
  END IF;

  IF v_is_staff THEN
    RETURN NEW;
  END IF;

  NEW.status := 'queued';
  NEW.paid := false;

  NEW.pages := LEAST(GREATEST(COALESCE(NEW.pages, 1), 1), 2000);
  NEW.copies := LEAST(GREATEST(COALESCE(NEW.copies, 1), 1), 100);
  NEW.customer_name := LEFT(COALESCE(NULLIF(TRIM(NEW.customer_name), ''), 'Walk-in'), 80);
  NEW.customer_phone := LEFT(COALESCE(NEW.customer_phone, ''), 20);
  NEW.notes := LEFT(COALESCE(NEW.notes, ''), 500);

  IF NEW.color_mode NOT IN ('bw', 'color') THEN NEW.color_mode := 'bw'; END IF;
  IF NEW.sides NOT IN ('single', 'double') THEN NEW.sides := 'single'; END IF;
  IF NEW.paper_size NOT IN ('A4', 'Letter', 'Legal', 'A3') THEN NEW.paper_size := 'A4'; END IF;

  v_per_page := CASE WHEN NEW.color_mode = 'color' THEN 8 ELSE 2 END;
  v_paper := CASE NEW.paper_size WHEN 'Legal' THEN 0.8 WHEN 'A3' THEN 1.6 ELSE 0.5 END;
  v_sheets := GREATEST(1, CEIL((NEW.pages::numeric / CASE WHEN NEW.sides = 'double' THEN 2 ELSE 1 END) * NEW.copies));
  v_printing := NEW.pages * NEW.copies * v_per_page * 0.85;
  IF NEW.sides = 'double' THEN
    v_printing := v_printing - (NEW.pages * NEW.copies * v_per_page * 0.10);
  END IF;
  v_subtotal := v_printing + (v_sheets * v_paper);
  v_min := ROUND(v_subtotal * 1.18, 2);

  IF COALESCE(NEW.total, 0) < v_min THEN
    NEW.total := v_min;
  END IF;

  RETURN NEW;
END;
$$;

DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role);
DROP FUNCTION IF EXISTS public.is_shop_operator(uuid, uuid);