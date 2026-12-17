// Maps rows from the leads server functions to the Lead shape the screens use.
import { getDashboardStats, getLatestRun, listLeads, updateLeadFn } from "./leads.functions";
import type { City, EmailStatus, Lead } from "@/data/mockLeads";

export type ReviewAction = "pending" | "approved" | "rejected";
export type ReviewDecision = Exclude<ReviewAction, "pending">;

export interface RunRow {
  discovered: number;
  duplicates: number;
  ready: number;
}

/** Maps a leads row to the Lead shape the screens use. */
function toLead(r: {
  id: string; company_name: string | null; domain: string | null; city: string | null; score: number | null;
  pain_signal: string | null; disqualify_reason: string | null; qualified: string | null;
  email_status: string | null; draft: string | null;
  judge_verdict: string | null; judge_claims: string | null; action: string | null;
  gmail_draft_created: string | null; draft_source: string | null;
}): Lead {
  const status: Lead["status"] =
    r.action === "rejected" ? "rejected" : r.qualified !== "yes" ? "disqualified" : r.action === "approved" ? "approved" : "pending";
  const es = r.email_status;
  const emailStatus: EmailStatus | null =
    es === "verified" || es === "risky" || es === "unverified" || es === "none" ? es : null;
  const draftSource = r.draft_source?.toLowerCase();
  return {
    id: r.id,
    companyName: r.company_name ?? "",
    domain: r.domain ?? "",
    city: (r.city ?? "Pune") as City,
    score: r.score ?? 0,
    reason: r.disqualify_reason ?? "",
    painSignal: r.pain_signal ?? "",
    founder: "",
    email: "",
    emailStatus,
    drafts: r.draft ? [r.draft] : [],
    judgeVerdict: r.judge_verdict === "PASS" ? "PASS" : "FLAGGED",
    flaggedClaims: r.judge_claims ? r.judge_claims.split(";").map((s) => s.trim()).filter(Boolean) : [],
    status,
    gmailDraftCreated: r.gmail_draft_created === "yes",
    ...(draftSource?.includes("template") ? { draftSource: "template" as const } : draftSource === "ai" ? { draftSource: "ai" as const } : {}),
  };
}

export const leadsQuery = {
  queryKey: ["leads"] as const,
  queryFn: async (): Promise<Lead[]> => (await listLeads()).map(toLead),
  refetchInterval: 5000,
};

export const latestRunQuery = {
  queryKey: ["runs", "latest"] as const,
  queryFn: (): Promise<RunRow> => getLatestRun(),
  refetchInterval: 5000,
};

export async function updateLead(id: string, action: ReviewDecision) {
  await updateLeadFn({ data: { id, patch: { action } } });
}

export const dashboardStatsQuery = {
  queryKey: ["dashboard-stats"] as const,
  queryFn: () => getDashboardStats(),
  refetchInterval: 5000,
};
