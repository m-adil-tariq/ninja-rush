// Form rules shared by the client forms (and, later, the API routes).
// Each function returns an error message, or "" when the value is fine.
export function validateUsername(value) {
  if (!/^[A-Za-z0-9_]{3,20}$/.test(value)) {
    return "Username must be 3-20 characters: letters, numbers or underscore.";
  }
  return "";
}

export function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address.";
}

export function validatePassword(value) {
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (!/\d/.test(value)) return "Password must contain at least one number.";
  return "";
}

// After login we send people back to the page they wanted (?next=/profile).
// Only allow paths inside our own site, otherwise "?next=https://evil.com" would be an open redirect.
export function safeRedirectPath(value) {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return "/";
}

export function validateBio(value) {
  return value.length > 160 ? "Bio can be 160 characters at most." : "";
}

export function validateAnnouncement({ title, body, emoji }) {
  if (title.length < 3 || title.length > 60) return "Title must be 3-60 characters.";
  if (body.length < 3 || body.length > 300) return "Message must be 3-300 characters.";
  return emoji.length > 8 ? "Use a single emoji." : "";
}
