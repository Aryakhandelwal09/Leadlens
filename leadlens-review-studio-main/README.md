# LeadLens Review Studio

Build a web app called "LeadLens AI": a lead qualification and outreach review tool for Pune and Nagpur real estate companies. Use mock data only for now. No backend, no login. Keep all mock data in one file, src/data/mockLeads.ts, so I can swap it for a database later.

LAYOUT

A top bar with the app name and 3 tabs: "Run", "Review", "Dashboard". Clean, calm, professional look. A warm off-white background in light mode, support dark mode, one accent colour (a deep teal), rounded cards, no gradients. Fully responsive; on mobile the Review screen stacks vertically.

TAB 1: RUN

A campaign form in a card:

- City (select: Pune, Nagpur)

- Source (select: Google search via Serper, MahaRERA public data)

- Qualification rules (textarea, default: "Active website, 2+ ongoing projects, no solo brokers")

- What I am pitching (textarea, default: "AI site-visit booking assistant for real estate developers")

- A "Run pipeline" button.

When clicked, show a simulated live progress tracker for about 6 seconds with three counters that count up: Discovered, Duplicates skipped, Ready for scoring. Finish by showing "Run complete. Open Review." Show a small "Sample data" label near it.

TAB 2: REVIEW

Two sub-tabs: "Qualified leads (score 7-10)" and "Who we ignored (score 1-6)".

Qualified tab: a list of lead cards. Each card is a split layout.

- Left panel: company name, domain, city, a score badge like "9/10", an email status badge (green "Verified", amber "Unverified", grey "No contact"), founder name, the email address, and the website pain signal as a short quote.

- Right panel: an editable textarea with the 80-100 word email draft, and an AI Judge badge. If PASS show a green badge "PASS: grounded in site text". If FLAGGED show an amber badge listing the unsupported claims, for example "FLAGGED: award not found on site".

- Buttons under the draft: Approve, Regenerate, Reject.

  - Approve: card shows "Approved: saved as a Gmail draft, not sent" and the buttons disappear.

  - Regenerate: show a short loading state, then swap the draft for the next alternative from the mock data and reset the Judge badge.

  - Reject: card shows "Rejected" and moves to the ignored list.

Nothing is ever sent automatically; say so in a small note at the top of the Review tab.

Ignored tab: a simple list with company, domain, score, and a one-line reason, like "Dropped (3/10): solo agent, no project website".

TAB 3: DASHBOARD

A summary strip of 8 cards, each computed from the mock data: Leads processed, Duplicates skipped, Disqualification rate, Verified contact rate, Drafts flagged by Judge, Drafts approved, Estimated cost in rupees, Estimated hours saved. Below it, one simple horizontal funnel: Leads processed, Qualified, Verified email. Label the whole tab "Sample data, not measured results".

MOCK DATA (src/data/mockLeads.ts)

Create 8 leads with these fields: id, companyName, domain, city, score, reason, painSignal, founder, email, emailStatus ("verified", "unverified", "none"), drafts (array of 2 draft strings), judgeVerdict ("PASS" or "FLAGGED"), flaggedClaims (array), status ("pending", "approved", "rejected", "disqualified"). Use made-up company names and domains ending in .example. Make 5 qualified leads (scores 7 to 10; one with a FLAGGED verdict, one Unverified email, one with no contact) and 3 disqualified leads with reasons. Draft emails must be 80 to 100 words, plain text, no placeholders.

Use React with TypeScript and Tailwind. Do not add authentication, a database, or API calls. Make interactions work with React state only.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b53ca47a-7c1f-51d6-aa14-7f6a5d0bfb4b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
