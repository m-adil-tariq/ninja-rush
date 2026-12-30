// Role helpers. Higher rank = more powers (admin can do everything a worker can).
export const ROLE_RANK = { guest: 0, user: 1, worker: 2, admin: 3 };

// True if `role` is at least as powerful as `minRole`.
export function hasRole(role, minRole) {
  return ROLE_RANK[role ?? "guest"] >= ROLE_RANK[minRole ?? "guest"];
}
