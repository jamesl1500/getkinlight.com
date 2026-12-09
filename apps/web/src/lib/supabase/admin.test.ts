import { afterEach, describe, expect, it, vi } from "vitest";

const createClient = vi.hoisted(() => vi.fn(() => ({ kind: "admin" })));
vi.mock("@supabase/supabase-js", () => ({ createClient }));

import { createAdminClient } from "./admin";

afterEach(() => {
  vi.unstubAllEnvs();
  createClient.mockClear();
});

describe("createAdminClient", () => {
  it("returns null when the secret key is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.com");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(createAdminClient()).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it("creates a client that never stores a session", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.com");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
    expect(createAdminClient()).toEqual({ kind: "admin" });
    expect(createClient).toHaveBeenCalledWith(
      "https://db.example.com",
      "sb_secret_test",
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
  });
});
