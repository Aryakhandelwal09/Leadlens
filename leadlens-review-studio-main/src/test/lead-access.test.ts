import { describe, expect, it } from "vitest";
import { assertLeadAccess } from "@/lib/lead-access";

const allowedEmail = "owner@example.com";
const allowedUser = { email: allowedEmail };

describe("Lead server-function access", () => {
  it("rejects a signed-out request with 401 before looking up lead data", async () => {
    let lookedUp = false;
    await expect(
      assertLeadAccess(null, allowedEmail, async () => {
        lookedUp = true;
        return allowedUser;
      }),
    ).rejects.toMatchObject({ status: 401 });
    expect(lookedUp).toBe(false);
  });

  it("rejects an invalid or expired session with 401", async () => {
    await expect(assertLeadAccess("Bearer invalid", allowedEmail, async () => null)).rejects.toMatchObject({ status: 401 });
  });

  it("rejects a signed-in request from a different email with 403", async () => {
    await expect(
      assertLeadAccess("Bearer valid", allowedEmail, async () => ({ email: "other@example.com" })),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("allows only the exact configured email", async () => {
    await expect(assertLeadAccess("Bearer valid", allowedEmail, async () => allowedUser)).resolves.toBeUndefined();
    await expect(assertLeadAccess("Bearer valid", undefined, async () => allowedUser)).rejects.toMatchObject({ status: 403 });
  });
});
