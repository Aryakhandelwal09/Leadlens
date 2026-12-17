import { useState } from "react";
import type { EmailStatus, Lead } from "@/data/mockLeads";
import type { ReviewAction, ReviewDecision } from "@/lib/leads-db";
import { canApproveLead } from "@/lib/review-rules";

const statusBadge: Record<EmailStatus, { label: string; cls: string }> = {
  verified: { label: "Email: verified", cls: "bg-success-soft text-success" },
  risky: { label: "Email: risky", cls: "bg-warning-soft text-warning" },
  unverified: { label: "Email: unverified", cls: "bg-warning-soft text-warning" },
  none: { label: "Email: none", cls: "bg-muted text-muted-foreground" },
};

const actionBadge: Record<ReviewAction, string> = {
  pending: "bg-muted text-muted-foreground",
  approved: "bg-success-soft text-success",
  rejected: "bg-destructive/10 text-destructive",
};

type Filter = "all" | ReviewAction;
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

interface Props {
  leads: Lead[];
  savingIds: ReadonlySet<string>;
  onAction: (id: string, action: ReviewDecision) => void;
}

const actionOf = (l: Lead): ReviewAction => (l.status === "disqualified" ? "pending" : l.status);

export function ReviewTab(props: Props) {
  const [sub, setSub] = useState<"qualified" | "ignored">("qualified");
  const [filter, setFilter] = useState<Filter>("all");
  // Rejected leads stay visible under the Rejected filter; "All" hides them as before.
  const qualifiedAll = props.leads.filter((l) => l.status !== "disqualified");
  const qualified = qualifiedAll.filter((l) => (filter === "all" ? l.status !== "rejected" : actionOf(l) === filter));
  const ignored = props.leads.filter((l) => l.status === "rejected" || l.status === "disqualified");

  return (
    <div>
      <p className="mb-4 rounded-lg border bg-accent px-4 py-2 text-sm text-accent-foreground">
        Nothing is ever sent automatically. Draft and approval status sync with the external workflow.
      </p>
      <div role="tablist" className="mb-6 inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1">
        {([
          ["qualified", `Qualified leads (score 7-10)`],
          ["ignored", `Who we ignored (score 1-6)`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={sub === key}
            onClick={() => setSub(key)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${sub === key ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === "qualified" ? (
        <>
          <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${filter === f.key ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="grid gap-5">
            {qualified.length === 0 && (
              <p className="text-sm text-muted-foreground">{props.leads.length === 0 ? "No leads yet" : "No leads match this filter."}</p>
            )}
            {qualified.map((l) => (
              <LeadCard key={l.id} lead={l} saving={props.savingIds.has(l.id)} onAction={props.onAction} />
            ))}
          </div>
        </>
      ) : props.leads.length === 0 ? (
        <p className="text-sm text-muted-foreground">No leads yet</p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {ignored.map((l) => (
            <li key={l.id} className="grid gap-1 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
              <div className="min-w-0">
                <div className="font-medium">{l.companyName}</div>
                <div className="truncate text-sm text-muted-foreground">{l.domain}</div>
              </div>
              <div className="text-sm text-muted-foreground">
                {l.status === "rejected"
                  ? `Rejected (${l.score}/10): rejected during review`
                  : `Dropped (${l.score}/10): ${l.reason.charAt(0).toLowerCase()}${l.reason.slice(1)}`}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LeadCard({ lead, saving, onAction }: { lead: Lead; saving: boolean; onAction: Props["onAction"] }) {
  const action = actionOf(lead);
  const badgeLabel = lead.emailStatus ? statusBadge[lead.emailStatus].label : "";
  const badgeClass = lead.emailStatus ? statusBadge[lead.emailStatus].cls : "";
  const approved = action === "approved";
  const rejected = action === "rejected";
  const canApprove = canApproveLead(lead.judgeVerdict);

  return (
    <article className="grid overflow-hidden rounded-xl border bg-card md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="border-b p-5 md:border-b-0 md:border-r">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold">{lead.companyName}</h3>
            <p className="truncate text-sm text-muted-foreground">{lead.domain} · {lead.city}</p>
          </div>
          <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold text-primary-foreground">{lead.score}/10</span>
        </div>
        <div className="mt-4 space-y-1 text-sm">
          <div className="flex flex-wrap gap-1.5">
            {badgeLabel && <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}>{badgeLabel}</span>}
            <span data-testid="action-badge" className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${actionBadge[action]}`}>{action}</span>
            {lead.gmailDraftCreated && <span className="inline-block rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">Draft created</span>}
          </div>
        </div>
        <blockquote className="mt-4 border-l-2 border-primary pl-3 text-sm italic text-muted-foreground">
          "{lead.painSignal}"
        </blockquote>
      </div>

      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={`draft-${lead.id}`} className="text-sm font-medium">Email draft</label>
            {lead.draftSource && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              {lead.draftSource === "template" ? "Template draft" : "AI draft"}
            </span>}
          </div>
          {lead.judgeVerdict === "PASS" ? (
            <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">PASS: grounded in site text</span>
          ) : (
            <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning">
              FLAGGED: {lead.flaggedClaims.length > 0 ? lead.flaggedClaims.join(", ").toLowerCase() : "needs review"}
            </span>
          )}
        </div>
        <textarea
          id={`draft-${lead.id}`}
          rows={8}
          value={lead.drafts[0] ?? ""}
          readOnly
          className="w-full rounded-lg border border-input bg-background p-3 text-sm leading-relaxed focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
        {approved ? (
          <p className="mt-3 rounded-lg bg-success-soft px-3 py-2 text-sm font-medium text-success">Approved: not sent</p>
        ) : rejected ? (
          <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">Rejected</p>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {canApprove ? (
              <button disabled={saving} onClick={() => onAction(lead.id, "approved")} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60">Approve</button>
            ) : (
              <span className="rounded-lg bg-warning-soft px-3 py-2 text-xs font-medium text-warning">Needs review</span>
            )}
            <button disabled={saving} onClick={() => onAction(lead.id, "rejected")} className="rounded-lg border px-4 py-2 text-sm font-medium text-destructive hover:bg-muted disabled:opacity-60">Reject</button>
          </div>
        )}
      </div>
    </article>
  );
}
