import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardTab } from "@/components/leadlens/DashboardTab";
import { ReviewTab } from "@/components/leadlens/ReviewTab";
import type { EmailStatus, Lead } from "@/data/mockLeads";
import { LEAD_COLUMNS } from "@/lib/leads.functions";

const lead: Lead = {
  id: "lead-1",
  companyName: "Example Developers",
  domain: "developers.example",
  city: "Pune",
  score: 9,
  reason: "Qualified sample lead",
  painSignal: "Site visits require a phone call.",
  founder: "Private Founder",
  email: "private@example.com",
  emailStatus: "risky",
  drafts: ["A sample draft that contains no contact details."],
  judgeVerdict: "PASS",
  flaggedClaims: [],
  status: "pending",
};

function review(leads: Lead[]) {
  return <ReviewTab leads={leads} savingIds={new Set()} onAction={() => {}} />;
}

describe("Lead privacy and empty states", () => {
  it("selects only the explicit non-contact lead columns", () => {
    expect(LEAD_COLUMNS.split(",")).toEqual([
      "id",
      "company_name",
      "domain",
      "city",
      "score",
      "pain_signal",
      "disqualify_reason",
      "qualified",
      "email_status",
      "draft",
      "judge_verdict",
      "judge_claims",
      "action",
      "gmail_draft_created",
      "draft_source",
    ]);
  });

  it("shows exact email-status badges without displaying contact values", () => {
    const { rerender } = render(review([lead]));
    expect(screen.getByText("Email: risky")).toBeInTheDocument();
    expect(screen.queryByText(/Private Founder|private@example\.com/)).not.toBeInTheDocument();

    for (const status of ["verified", "unverified", "none"] as const) {
      rerender(review([{ ...lead, emailStatus: status }]));
      expect(screen.getByText(`Email: ${status}`)).toBeInTheDocument();
    }

    rerender(review([{ ...lead, emailStatus: null }]));
    expect(screen.queryByText(/^Email:/)).not.toBeInTheDocument();
  });

  it("shows the empty Review state without seeding leads", () => {
    render(review([]));
    expect(screen.getByText("No leads yet")).toBeInTheDocument();
  });

  it("shows zero Dashboard counters when there are no leads", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity, refetchOnMount: false, retry: false } },
    });
    queryClient.setQueryData(["dashboard-stats"], { draftsCreated: 5 });
    render(
      <QueryClientProvider client={queryClient}>
        <DashboardTab leads={[]} duplicates={9} />
      </QueryClientProvider>,
    );

    expect(screen.getByText("No leads yet")).toBeInTheDocument();
    for (const label of ["Total leads", "Qualified", "Pending", "Approved", "Rejected", "Drafts created", "Duplicates skipped"]) {
      const card = screen.getByText(label, { selector: "div" }).parentElement;
      expect(card).not.toBeNull();
      expect(within(card as HTMLElement).getByText("0")).toBeInTheDocument();
    }
    expect(screen.getByText("0%")).toBeInTheDocument();
  });
});
