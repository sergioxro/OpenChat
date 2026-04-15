export const ALLOWED_USER_EMAILS_ENV = "ALLOWED_USER_EMAILS";

const EMAIL_SEPARATOR_RE = /[\n,]/;

export function normalizeAllowedUserEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function parseAllowedUserEmails(value: string | undefined): Set<string> {
  if (!value) {
    return new Set();
  }

  return new Set(
    value
      .split(EMAIL_SEPARATOR_RE)
      .map((email) => normalizeAllowedUserEmail(email))
      .filter((email) => email.length > 0),
  );
}

export function isUserEmailAllowed(
  allowedEmails: Set<string>,
  email: string | undefined | null,
): boolean {
  if (allowedEmails.size === 0) {
    return true;
  }

  if (!email) {
    return false;
  }

  return allowedEmails.has(normalizeAllowedUserEmail(email));
}

export function getAllowedUserEmailsFromEnv(
  envValue = process.env.ALLOWED_USER_EMAILS,
): Set<string> {
  return parseAllowedUserEmails(envValue);
}
