import { z } from "zod";

export const PlanIdSchema = z.enum(["free", "plus"]);
export type PlanId = z.infer<typeof PlanIdSchema>;

export const BillingIntervalSchema = z.enum(["month", "year"]);
export type BillingInterval = z.infer<typeof BillingIntervalSchema>;

export const BillingStatusResponseSchema = z.object({
  ok: z.literal(true),
  plan: PlanIdSchema,
  status: z.string(),
  interval: BillingIntervalSchema.nullable(),
  currentPeriodEnd: z.string().nullable(),
  cancelAtPeriodEnd: z.boolean(),
  trialAvailable: z.boolean(),
  hasBillingAccount: z.boolean(),
});
export type BillingStatusResponse = z.infer<typeof BillingStatusResponseSchema>;

export const BillingSessionRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("checkout"), interval: BillingIntervalSchema }),
  z.object({ action: z.literal("portal") }),
]);
export type BillingSessionRequest = z.infer<typeof BillingSessionRequestSchema>;

export const BillingSessionResponseSchema = z.object({
  ok: z.literal(true),
  url: z.url(),
});
export type BillingSessionResponse = z.infer<
  typeof BillingSessionResponseSchema
>;

export const AiUsageSchema = z.object({
  plan: PlanIdSchema,
  used: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
});
export type AiUsage = z.infer<typeof AiUsageSchema>;
