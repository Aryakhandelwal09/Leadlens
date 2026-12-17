import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";

export interface AccessUser {
  email?: string | null;
}

/** Rejects unauthenticated requests and authenticated users who are not the allowed account. */
export async function assertLeadAccess(
  authorization: string | null,
  allowedEmail: string | undefined,
  lookupUser: (token: string) => Promise<AccessUser | null>,
): Promise<void> {
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) throw new Response("Unauthorized", { status: 401 });

  let user: AccessUser | null;
  try {
    user = await lookupUser(token);
  } catch {
    user = null;
  }
  if (!user) throw new Response("Unauthorized", { status: 401 });
  if (!allowedEmail || user.email !== allowedEmail) {
    throw new Response("Forbidden", { status: 403 });
  }
}

function authFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    if (supabaseKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

/** Server boundary for every lead/run read and write. The database still uses the existing admin connection. */
export const requireAllowedUser = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const authorization = getRequest()?.headers.get("authorization") ?? null;
  const supabaseUrl = process.env["SUPABASE_URL"];
  const supabaseKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !supabaseKey) throw new Error("Supabase auth is not configured");

  const auth = createClient(supabaseUrl, supabaseKey, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: authFetch(supabaseKey) },
  });

  await assertLeadAccess(authorization, process.env["ALLOWED_EMAIL"], async (token) => {
    const { data, error } = await auth.auth.getUser(token);
    return error ? null : data.user;
  });
  return next();
});
