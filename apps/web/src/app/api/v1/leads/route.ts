import { withApiV1 } from "@/lib/api/v1";
import { subscribeLead } from "@/lib/leads";

export const POST = withApiV1(subscribeLead, {
  name: "leads-subscribe",
  maxRequests: 5,
  windowMs: 10 * 60_000,
  maxBodyBytes: 2_048,
});
