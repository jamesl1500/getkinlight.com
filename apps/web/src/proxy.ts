import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Only the versioned, rate-limited API is public. The unversioned handlers are
// internal building blocks for /api/v1, except these two.
const PUBLIC_UNVERSIONED_API = new Set(["/api/health", "/api/stripe/webhook"]);

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    if (
      pathname.startsWith("/api/v1/") ||
      PUBLIC_UNVERSIONED_API.has(pathname)
    ) {
      return NextResponse.next();
    }
    return NextResponse.json(
      { ok: false, message: "Not found." },
      { status: 404 },
    );
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headersToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
          Object.entries(headersToSet).forEach(([name, value]) => {
            response.headers.set(name, value);
          });
        },
      },
    },
  );

  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/assistant/:path*",
    "/auth/:path*",
    "/calendar/:path*",
    "/care/:path*",
    "/conversations/:path*",
    "/dashboard/:path*",
    "/family/:path*",
    "/settings/:path*",
    "/supply/:path*",
    "/tasks/:path*",
  ],
};
