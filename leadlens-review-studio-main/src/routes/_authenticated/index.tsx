import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Lead } from "@/data/mockLeads";
import { latestRunQuery, leadsQuery, updateLead, type ReviewDecision } from "@/lib/leads-db";
import { RunTab } from "@/components/leadlens/RunTab";
import { ReviewTab } from "@/components/leadlens/ReviewTab";
import { DashboardTab } from "@/components/leadlens/DashboardTab";
import { supabase } from "@/integrations/supabase/client";

type Tab = "run" | "review" | "dashboard";
const TABS: { key: Tab; label: string }[] = [
  { key: "run", label: "Run" },
  { key: "review", label: "Review" },
  { key: "dashboard", label: "Dashboard" },
];

export const Route = createFileRoute("/_authenticated/")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const t = search["tab"];
    return t === "review" || t === "dashboard" ? { tab: t } : {};
  },
  head: () => ({
    meta: [
      { title: "LeadLens AI: lead qualification for real estate" },
      { name: "description", content: "Qualify Pune and Nagpur real estate leads and review outreach drafts before anything is sent." },
      { property: "og:title", content: "LeadLens AI" },
      { property: "og:description", content: "Qualify real estate leads and review outreach drafts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { tab = "run" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const leadsQ = useQuery(leadsQuery);
  const runQ = useQuery(latestRunQuery);
  const leads = leadsQ.data ?? [];
  const [savingIds, setSavingIds] = useState<ReadonlySet<string>>(new Set());
  const [signingOut, setSigningOut] = useState(false);
  const mark = (id: string, on: boolean) =>
    setSavingIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id); else next.delete(id);
      return next;
    });
  const save = useMutation({
    mutationFn: (v: { id: string; action: ReviewDecision }) => updateLead(v.id, v.action),
    onMutate: async (v) => {
      mark(v.id, true);
      await qc.cancelQueries({ queryKey: leadsQuery.queryKey });
      const previous = qc.getQueryData<Lead[]>(leadsQuery.queryKey);
      qc.setQueryData<Lead[]>(leadsQuery.queryKey, (ls) =>
        ls?.map((l) => (l.id === v.id ? { ...l, status: v.action } : l)),
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(leadsQuery.queryKey, ctx.previous);
      toast.error("Could not save. Your change was undone.");
    },
    onSettled: (_d, _e, v) => {
      mark(v.id, false);
      void qc.invalidateQueries({ queryKey: leadsQuery.queryKey });
    },
  });
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  async function signOut() {
    setSigningOut(true);
    await qc.cancelQueries();
    qc.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Could not sign out. Please try again.");
      setSigningOut(false);
      return;
    }
    await navigate({ to: "/auth", replace: true });
  }

  const setTab = (t: Tab) => navigate({ to: ".", search: t === "run" ? {} : { tab: t } });
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">L</span>
            <span className="font-semibold tracking-tight">LeadLens AI</span>
          </div>
          <nav role="tablist" className="order-3 flex w-full gap-1 rounded-lg bg-muted p-1 sm:order-none sm:w-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`flex-1 rounded-md px-4 py-1.5 text-sm font-medium transition-colors sm:flex-none ${tab === t.key ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark((d) => !d)} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted" aria-label="Toggle dark mode">
              {dark ? "Light" : "Dark"}
            </button>
            <button onClick={signOut} disabled={signingOut} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-60">
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {tab === "run" && <RunTab onOpenReview={() => setTab("review")} />}
        {tab !== "run" && leadsQ.isPending && <p className="text-sm text-muted-foreground">Loading leads…</p>}
        {tab !== "run" && leadsQ.isError && <p className="text-sm text-destructive">Could not load leads. Your account may not have access.</p>}
        {tab === "review" && leadsQ.data && (
          <ReviewTab
            leads={leads}
            savingIds={savingIds}
            onAction={(id, action) => save.mutate({ id, action })}
          />
        )}
        {tab === "dashboard" && leadsQ.data && <DashboardTab leads={leads} duplicates={runQ.data?.duplicates ?? 0} />}
      </main>
      <Toaster />
    </div>
  );
}
