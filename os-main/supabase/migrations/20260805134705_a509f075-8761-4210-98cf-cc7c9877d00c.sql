-- 1) Server-side pricing guard for public job submissions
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
    v_is_staff := public.has_role(auth.uid(), 'admin') OR public.is_shop_operator(auth.uid(), NEW.shop_id);
  END IF;

  -- Staff may set prices / payment status freely.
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

  -- Recompute the minimum acceptable price from trusted, stored settings.
  v_per_page := CASE WHEN NEW.color_mode = 'color' THEN 8 ELSE 2 END;
  v_paper := CASE NEW.paper_size
    WHEN 'Legal' THEN 0.8
    WHEN 'A3' THEN 1.6
    ELSE 0.5 END;
  v_sheets := GREATEST(1, CEIL((NEW.pages::numeric / CASE WHEN NEW.sides = 'double' THEN 2 ELSE 1 END) * NEW.copies));
  -- draft quality is the cheapest legitimate multiplier (0.85)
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

DROP TRIGGER IF EXISTS jobs_enforce_submission ON public.jobs;
CREATE TRIGGER jobs_enforce_submission
BEFORE INSERT ON public.jobs
FOR EACH ROW EXECUTE FUNCTION public.enforce_job_submission();

REVOKE ALL ON FUNCTION public.enforce_job_submission() FROM PUBLIC, anon, authenticated;

-- 2) Restrict SECURITY DEFINER role helpers so signed-in users can only probe themselves
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('role', true) <> 'service_role'
     AND auth.uid() IS DISTINCT FROM _user_id THEN
    RETURN false;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_shop_operator(_user_id uuid, _shop_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_setting('role', true) <> 'service_role'
     AND auth.uid() IS DISTINCT FROM _user_id THEN
    RETURN false;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'operator' AND shop_id = _shop_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_shop_operator(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_shop_operator(uuid, uuid) TO authenticated, service_role;