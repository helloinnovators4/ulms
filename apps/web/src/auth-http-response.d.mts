export type AuthFailure = "session-expired" | "forbidden" | null;
export function classifyAuthFailure(status: number): AuthFailure;
