import { GET as legacyGet, POST as legacyPost } from "../../billing/route";
import { withApiV1 } from "@/lib/api/v1";

export const GET = withApiV1(legacyGet, {
  name: "billing-status",
  maxRequests: 60,
  windowMs: 60_000,
  maxBodyBytes: 0,
});

export const POST = withApiV1(legacyPost, {
  name: "billing-session",
  maxRequests: 10,
  windowMs: 60_000,
  maxBodyBytes: 1_024,
});
