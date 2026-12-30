export function isAssignmentPastDue(dueAt, now = Date.now()) {
  if (dueAt === null || dueAt === undefined) return false;
  if (typeof dueAt !== "string" || !Number.isFinite(now)) return false;
  const deadline = Date.parse(dueAt);
  return Number.isFinite(deadline) && now > deadline;
}
