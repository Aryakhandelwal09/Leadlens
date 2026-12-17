import { useQuery } from "@tanstack/react-query";
import type { Lead } from "@/data/mockLeads";
import { dashboardStatsQuery } from "@/lib/leads-db";

const pct = (n: number, d: number) => (d === 0 ? "0%" : `${Math.round((n / d) * 100)}%`);

export function DashboardTab({ leads, duplicates }: { leads: Lead[]; duplicates: number }) {
  const statsQ = useQuery(dashboardStatsQuery);
  const stats_ = statsQ.data;
  const total = leads.length;
  const qualified = leads.filter((l) => l.status !== "disqualified");
  const pending = leads.filter((l) => l.status === "pending").length;
  const approved = leads.filter((l) => l.status === "approved").length;
  const rejected = leads.filter((l) => l.status === "rejected").length;
  const verified = qualified.filter((l) => l.emailStatus === "verified").length;

  const stats = [
    ["Total leads", String(total)],
    ["Qualified", String(qualified.length)],
    ["Pending", String(pending)],
    ["Approved", String(approved)],
    ["Rejected", String(rejected)],
    ["Drafts created", total === 0 ? "0" : stats_ ? String(stats_.draftsCreated) : "…"],
    ["Duplicates skipped", total === 0 ? "0" : String(duplicates)],
    ["Verified contact rate", pct(verified, qualified.length)],
  ];
  const funnel = [
    ["Leads processed", total],
    ["Qualified", qualified.length],
    ["Verified email", verified],
  ] as const;

  return (
    <div>
      <p className="mb-4 inline-block rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Sample data, not measured results</p>
      {total === 0 && <p className="mb-4 text-sm text-muted-foreground">No leads yet</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <div className="text-2xl font-semibold tabular-nums">{value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>
      <section className="mt-6 rounded-xl border bg-card p-6">
        <h2 className="font-semibold">Funnel</h2>
        <div className="mt-4 grid gap-3">
          {funnel.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-3 text-sm">
              <span className="text-muted-foreground">{label}</span>
              <div className="h-8 rounded-md bg-muted">
                <div className="flex h-full items-center rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground" style={{ width: `${Math.max(8, total ? (value / total) * 100 : 0)}%` }}>
                  {value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
