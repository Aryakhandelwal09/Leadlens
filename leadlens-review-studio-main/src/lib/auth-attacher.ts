import { createMiddleware } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

/** Adds the browser session token to server-function requests; the server validates it. */
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ sendContext: token ? { headers: { Authorization: `Bearer ${token}` } } : {} });
});
