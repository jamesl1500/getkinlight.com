import { withApiV1 } from "@/lib/api/v1";
import { unsubscribeLead } from "@/lib/leads";

export const POST = withApiV1(unsubscribeLead, {
  name: "leads-unsubscribe",
  maxRequests: 20,
  windowMs: 10 * 60_000,
  maxBodyBytes: 512,
});
