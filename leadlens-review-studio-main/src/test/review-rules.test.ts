import { describe, expect, it } from "vitest";
import { canApproveLead, reviewPatchSchema } from "@/lib/review-rules";

const id = "5092a826-2985-4a4d-9a9b-ea5a3228e642";

describe("Review update rules", () => {
  it("allows only approved and rejected actions", () => {
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "approved" } }).success).toBe(true);
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "rejected" } }).success).toBe(true);
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "pending" } }).success).toBe(false);
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "regenerate" } }).success).toBe(false);
  });

  it("rejects draft, Judge, and unknown column edits", () => {
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "approved", draft: "Changed" } }).success).toBe(false);
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "approved", judge_verdict: "PASS" } }).success).toBe(false);
    expect(reviewPatchSchema.safeParse({ id, patch: { action: "approved", company_name: "Changed" } }).success).toBe(false);
  });

  it("allows approval only for an exact PASS verdict", () => {
    expect(canApproveLead("PASS")).toBe(true);
    expect(canApproveLead("FLAGGED")).toBe(false);
    expect(canApproveLead(null)).toBe(false);
  });
});
