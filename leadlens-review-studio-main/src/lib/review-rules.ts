import { z } from "zod";

export const reviewPatchSchema = z
  .object({
    id: z.string().uuid(),
    patch: z
      .object({
        action: z.enum(["approved", "rejected"]),
      })
      .strict(),
  })
  .strict();

export const canApproveLead = (judgeVerdict: string | null) => judgeVerdict === "PASS";
