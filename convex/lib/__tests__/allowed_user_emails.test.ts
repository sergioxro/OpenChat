import { describe, expect, it } from "vitest";
import {
  getAllowedUserEmailsFromEnv,
  isUserEmailAllowed,
  normalizeAllowedUserEmail,
  parseAllowedUserEmails,
} from "../allowed_user_emails";

describe("allowed_user_emails", () => {
  it("normalizes and deduplicates emails from comma and newline separated env values", () => {
    const allowedEmails = parseAllowedUserEmails(
      " Admin@example.com,editor@example.com\nadmin@example.com ",
    );

    expect([...allowedEmails]).toEqual(["admin@example.com", "editor@example.com"]);
  });

  it("treats an empty allowlist as unrestricted", () => {
    const allowedEmails = parseAllowedUserEmails(undefined);

    expect(isUserEmailAllowed(allowedEmails, "anyone@example.com")).toBe(true);
  });

  it("requires a matching email when an allowlist is configured", () => {
    const allowedEmails = getAllowedUserEmailsFromEnv("admin@example.com,editor@example.com");

    expect(isUserEmailAllowed(allowedEmails, "ADMIN@example.com")).toBe(true);
    expect(isUserEmailAllowed(allowedEmails, "viewer@example.com")).toBe(false);
    expect(isUserEmailAllowed(allowedEmails, undefined)).toBe(false);
  });

  it("normalizes a single email consistently", () => {
    expect(normalizeAllowedUserEmail(" User@Example.com ")).toBe("user@example.com");
  });
});
