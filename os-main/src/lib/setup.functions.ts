import { createServerFn } from "@tanstack/react-start";

export const DEFAULT_ADMIN_EMAIL = "admin@shopos.local";
export const DEFAULT_ADMIN_PASSWORD = "Admin@123";

/**
 * First-setup only: creates the default admin account when the network has no
 * admin yet. Once any admin role row exists this becomes a no-op forever.
 */
export const ensureDefaultAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { count, error: countError } = await supabaseAdmin
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  if (countError) throw new Error(countError.message);
  if ((count ?? 0) > 0) return { created: false as const };

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email: DEFAULT_ADMIN_EMAIL,
    password: DEFAULT_ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "SkipPrint Admin" },
  });

  let userId = created?.user?.id ?? null;

  if (createError || !userId) {
    // The auth user may already exist from a partial earlier setup — reuse it.
    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    userId = list?.users.find((u) => u.email === DEFAULT_ADMIN_EMAIL)?.id ?? null;
    if (!userId) throw new Error(createError?.message ?? "Could not create the default admin");
  }

  await supabaseAdmin
    .from("profiles")
    .upsert({ id: userId, full_name: "SkipPrint Admin", must_change_password: true });

  await supabaseAdmin.from("user_roles").insert([
    { user_id: userId, role: "admin" },
    { user_id: userId, role: "operator" },
  ]);

  return { created: true as const };
});
