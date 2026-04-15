import { ConvexError } from "convex/values";
import { describe, expect, it, vi } from "vitest";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "../../_generated/dataModel";
import { ensureRegisteredUser } from "../auth_helper";

vi.mock("@convex-dev/auth/server", () => ({
  getAuthUserId: vi.fn(),
}));

const MOCK_USER_ID = "users:registered" as Id<"users">;

function createMockCtx(user: Record<string, unknown> | null) {
  return {
    db: {
      get: vi.fn().mockResolvedValue(user),
    },
  };
}

describe("ensureRegisteredUser", () => {
  it("returns the authenticated non-anonymous user", async () => {
    vi.mocked(getAuthUserId).mockResolvedValue(MOCK_USER_ID);
    const user = { _id: MOCK_USER_ID, isAnonymous: false, email: "user@example.com" };
    const ctx = createMockCtx(user);

    await expect(ensureRegisteredUser(ctx as never)).resolves.toEqual({
      user,
      userId: MOCK_USER_ID,
    });
  });

  it("rejects anonymous users", async () => {
    vi.mocked(getAuthUserId).mockResolvedValue(MOCK_USER_ID);
    const ctx = createMockCtx({ _id: MOCK_USER_ID, isAnonymous: true });

    await expect(ensureRegisteredUser(ctx as never)).rejects.toBeInstanceOf(ConvexError);
  });

  it("rejects when no auth user is present", async () => {
    vi.mocked(getAuthUserId).mockResolvedValue(null);
    const ctx = createMockCtx(null);

    await expect(ensureRegisteredUser(ctx as never)).rejects.toBeInstanceOf(ConvexError);
  });
});
