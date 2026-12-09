import { withApiV1 } from "@/lib/api/v1";
import { confirmLead } from "@/lib/leads";

export const POST = withApiV1(confirmLead, {
  name: "leads-confirm",
  maxRequests: 10,
  windowMs: 10 * 60_000,
  maxBodyBytes: 512,
});
