// All mock data lives here. Swap this file for a database query later.

export type City = "Pune" | "Nagpur";
export type EmailStatus = "verified" | "risky" | "unverified" | "none";
export type JudgeVerdict = "PASS" | "FLAGGED";
export type LeadStatus = "pending" | "approved" | "rejected" | "disqualified";

export interface Lead {
  id: string;
  companyName: string;
  domain: string;
  city: City;
  score: number;
  reason: string;
  painSignal: string;
  founder: string;
  email: string;
  emailStatus: EmailStatus | null;
  drafts: string[];
  judgeVerdict: JudgeVerdict;
  flaggedClaims: string[];
  status: LeadStatus;
  gmailDraftCreated?: boolean;
  draftSource?: "ai" | "template";
}

export const mockRunStats = {
  discovered: 42,
  duplicatesSkipped: 9,
  readyForScoring: 33,
};

/** Assumed costs for the sample dashboard, not measured. */
export const mockCostAssumptions = {
  costPerLeadRupees: 4.5,
  minutesSavedPerLead: 12,
};

export const mockLeads: Lead[] = [
  {
    id: "lead-1",
    companyName: "Sahyadri Heights Developers",
    domain: "sahyadriheights.example",
    city: "Pune",
    score: 9,
    reason: "Active website, 4 ongoing projects in Hinjewadi and Wakad, in-house sales team.",
    painSignal: "Site visits by appointment only. Call our office between 10am and 6pm to book.",
    founder: "Rohan Deshpande",
    email: "rohan@sahyadriheights.example",
    emailStatus: "verified",
    drafts: [
      "Hi Rohan, I was looking at Sahyadri Heights and noticed site visits for your four Hinjewadi and Wakad projects can only be booked by calling the office between 10am and 6pm. Many home buyers browse late in the evening, after work, and those enquiries often go cold by morning. We built an AI site-visit booking assistant that answers buyer questions from your project pages and books visits into your sales calendar at any hour. Would you be open to a short call next week to see whether it fits your team? Regards, Aditi",
      "Hi Rohan, quick note after visiting the Sahyadri Heights website. With four ongoing projects in Hinjewadi and Wakad, your office line must get busy, and the site asks buyers to call between 10am and 6pm to book a visit. Our AI assistant sits on your project pages, answers common questions about configurations and possession dates, and books site visits straight into your team's calendar, even at night. I would be glad to show you a ten minute demo using one of your own project pages. Does Thursday or Friday work for you? Regards, Aditi",
    ],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "pending",
  },
  {
    id: "lead-2",
    companyName: "Orange City Realty",
    domain: "orangecityrealty.example",
    city: "Nagpur",
    score: 8,
    reason: "Active website, 3 ongoing projects along Wardha Road, developer not a broker.",
    painSignal: "Fill the enquiry form and our team will get back to you within 48 hours.",
    founder: "Snehal Wankhede",
    email: "snehal@orangecityrealty.example",
    emailStatus: "verified",
    drafts: [
      "Hi Snehal, congratulations on Orange City Realty winning the Best Developer award in Nagpur this year. I noticed your website tells buyers your team will reply to enquiries within 48 hours. For projects along Wardha Road, two days is a long wait for a family comparing several options. Our AI site-visit booking assistant replies instantly, answers questions from your project pages, and books a visit slot while the buyer is still interested. Could we set up a short call next week so I can walk you through how it works? Regards, Aditi",
      "Hi Snehal, I was reading about your three ongoing projects along Wardha Road on the Orange City Realty website. The enquiry form says your team will get back within 48 hours, and buyers comparing projects often book with whoever answers first. Our AI site-visit booking assistant replies to buyers right away, answers questions using your own project details, and books visit slots into your sales calendar. Your team then spends time on serious buyers instead of chasing forms. Would a fifteen minute demo next week be useful? Regards, Aditi",
    ],
    judgeVerdict: "FLAGGED",
    flaggedClaims: ["Award not found on site"],
    status: "pending",
  },
  {
    id: "lead-3",
    companyName: "Koregaon Crest Homes",
    domain: "koregaoncrest.example",
    city: "Pune",
    score: 8,
    reason: "Active website, 2 ongoing projects in Kharadi, registered developer.",
    painSignal: "Weekend site visits are fully booked. Please check back next week.",
    founder: "Meera Kulkarni",
    email: "info@koregaoncrest.example",
    emailStatus: "unverified",
    drafts: [
      "Hi Meera, I saw on the Koregaon Crest Homes website that weekend site visits for your Kharadi projects are fully booked and buyers are asked to check back next week. That is a great sign of demand, but some of those buyers may not come back. Our AI site-visit booking assistant offers the next open weekday or evening slot right away, answers their questions from your project pages, and sends reminders so fewer visits are missed. Would you be open to a short call to see if this could help your sales team? Regards, Aditi",
      "Hi Meera, your Kharadi projects at Koregaon Crest Homes seem popular, since the website says weekend site visits are fully booked. When buyers are told to check back later, a few quietly move on to another project. Our AI assistant keeps them engaged by suggesting other open slots, answering common questions from your project details, and confirming visits with reminders on WhatsApp or email. It works alongside your sales team, not instead of it. Could I share a quick demo built on one of your project pages? Regards, Aditi",
    ],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "pending",
  },
  {
    id: "lead-4",
    companyName: "Vidarbha Greens Infra",
    domain: "vidarbhagreens.example",
    city: "Nagpur",
    score: 7,
    reason: "Active website, 2 ongoing plotted projects near MIHAN, small developer team.",
    painSignal: "Contact us for site visit details. No booking form on project pages.",
    founder: "Amol Bhoyar",
    email: "",
    emailStatus: "none",
    drafts: [
      "Hi Amol, I came across Vidarbha Greens Infra while looking at plotted projects near MIHAN. Your project pages describe both developments clearly, but buyers have to contact you separately to arrange a site visit, since there is no booking option on the page. Our AI site-visit booking assistant adds that option directly, answers questions about plot sizes and approvals from your own pages, and books visits into your calendar. It suits smaller teams well. Would you be interested in a short call to see how it might work? Regards, Aditi",
      "Hi Amol, your two plotted projects near MIHAN on the Vidarbha Greens Infra website look well presented. One small gap I noticed is that buyers cannot book a site visit from the project pages and must contact you first. Our AI assistant lets a buyer pick a visit slot right there, answers simple questions about plots and location from your existing content, and sends you a summary before each visit. For a small team, that can save many phone calls. Could we find fifteen minutes next week for a demo? Regards, Aditi",
    ],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "pending",
  },
  {
    id: "lead-5",
    companyName: "Baner Skyline Projects",
    domain: "banerskyline.example",
    city: "Pune",
    score: 10,
    reason: "Active website, 5 ongoing projects in Baner and Balewadi, large sales team.",
    painSignal: "Our relationship managers will call you back to schedule your site visit.",
    founder: "Kunal Joshi",
    email: "kunal@banerskyline.example",
    emailStatus: "verified",
    drafts: [
      "Hi Kunal, with five ongoing projects across Baner and Balewadi, Baner Skyline Projects must receive a steady flow of enquiries. Your website says relationship managers call buyers back to schedule site visits, which means each visit needs at least one phone call. Our AI site-visit booking assistant lets buyers choose a slot themselves, answers questions from your project pages, and passes a clear summary to the right relationship manager. Your team keeps the personal touch but skips the scheduling calls. Would you be open to a short demo next week? Regards, Aditi",
      "Hi Kunal, I was browsing the Baner Skyline Projects website and saw that every site visit is scheduled through a call back from a relationship manager. Across five projects in Baner and Balewadi, that adds up to a lot of calls just to fix a time. Our AI assistant handles the booking step on your project pages, answers common buyer questions from your own content, and hands each confirmed visit to your team with notes attached. Could I show you a ten minute walkthrough using one of your projects? Regards, Aditi",
    ],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "pending",
  },
  {
    id: "lead-6",
    companyName: "Shree Ganesh Properties",
    domain: "shreeganeshprops.example",
    city: "Pune",
    score: 3,
    reason: "Solo agent, no project website",
    painSignal: "",
    founder: "Prakash More",
    email: "prakash@shreeganeshprops.example",
    emailStatus: "unverified",
    drafts: [],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "disqualified",
  },
  {
    id: "lead-7",
    companyName: "Sitabuldi Estate Consultants",
    domain: "sitabuldiestate.example",
    city: "Nagpur",
    score: 4,
    reason: "Broker listing resale flats, no ongoing projects of their own",
    painSignal: "",
    founder: "Nikhil Thakre",
    email: "",
    emailStatus: "none",
    drafts: [],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "disqualified",
  },
  {
    id: "lead-8",
    companyName: "Hadapsar Homes Pvt Ltd",
    domain: "hadapsarhomes.example",
    city: "Pune",
    score: 5,
    reason: "Website inactive since 2022, only 1 completed project listed",
    painSignal: "",
    founder: "Swati Pawar",
    email: "contact@hadapsarhomes.example",
    emailStatus: "unverified",
    drafts: [],
    judgeVerdict: "PASS",
    flaggedClaims: [],
    status: "disqualified",
  },
];
