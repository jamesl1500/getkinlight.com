import { withApiV1 } from "@/lib/api/v1";
import { sendContactMessage } from "@/lib/leads";

export const POST = withApiV1(sendContactMessage, {
  name: "contact",
  maxRequests: 3,
  windowMs: 10 * 60_000,
  maxBodyBytes: 8_192,
});
