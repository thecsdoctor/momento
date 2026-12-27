import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { createCircleSignup, createTeamEnquiry } from "./queries/leads";

const consentSchema = z.boolean().refine((value) => value, {
  message: "Consent is required",
});

export const leadRouter = createRouter({
  createCircleSignup: publicQuery
    .input(z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(320),
      circleName: z.string().trim().min(1).max(120),
      plan: z.enum(["Free", "Momento Plus", "Momento Family"]),
      consent: consentSchema,
    }))
    .mutation(async ({ input }) => {
      await createCircleSignup(input);
      return { ok: true as const };
    }),

  createTeamEnquiry: publicQuery
    .input(z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(320),
      company: z.string().trim().min(1).max(160),
      employeeCount: z.number().int().min(10).max(500),
      message: z.string().trim().max(2000).optional(),
      consent: consentSchema,
    }))
    .mutation(async ({ input }) => {
      await createTeamEnquiry(input);
      return { ok: true as const };
    }),
});
