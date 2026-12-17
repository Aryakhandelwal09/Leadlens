import { createServerFn } from "@tanstack/react-start";
import { reviewPatchSchema } from "./review-rules";

export const LEAD_COLUMNS =
  "id,company_name,domain,city,score,pain_signal,disqualify_reason,qualified,email_status,draft,judge_verdict,judge_claims,action,gmail_draft_created,draft_source" as const;

export const listLeads = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("leads").select(LEAD_COLUMNS).order("score", { ascending: false }).limit(1000);
  if (error) {
    console.error("listLeads", error);
    throw new Error("Could not load leads");
  }
  return data;
});

export const getLatestRun = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // The generated types omit the runs table, so read it through an untyped client.
  const db = supabaseAdmin as unknown as import("@supabase/supabase-js").SupabaseClient;
  const { data, error } = await db
    .from("runs").select("discovered,duplicates,ready").order("started_at", { ascending: false }).limit(1).maybeSingle();
  if (error) {
    console.error("getLatestRun", error);
    throw new Error("Could not load run");
  }
  const run = data as { discovered: number | null; duplicates: number | null; ready: number | null } | null;
  return { discovered: run?.discovered ?? 0, duplicates: run?.duplicates ?? 0, ready: run?.ready ?? 0 };
});

// Review can change only the action, and only to approved or rejected.
export const updateLeadFn = createServerFn({ method: "POST" })
  .inputValidator((d) => reviewPatchSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let query = supabaseAdmin
      .from("leads")
      .update({ action: data.patch.action })
      .eq("id", data.id)
      .eq("qualified", "yes");
    if (data.patch.action === "approved") query = query.eq("judge_verdict", "PASS");
    const { data: rows, error } = await query.select("id");
    if (error) {
      console.error("updateLead", error);
      throw new Error("Could not save lead");
    }
    if (rows.length === 0) {
      throw new Error(data.patch.action === "approved" ? "Only qualified leads with a PASS verdict can be approved" : "Only qualified leads can be rejected");
    }
    return { ok: true };
  });

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const drafts = await supabaseAdmin.from("leads").select("id", { count: "exact", head: true }).eq("gmail_draft_created", "yes");
  if (drafts.error) {
    console.error("getDashboardStats", drafts.error);
    throw new Error("Could not load dashboard");
  }
  return { draftsCreated: drafts.count ?? 0 };
});
