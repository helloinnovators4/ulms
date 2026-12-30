export type ReleasedResultsSummary = {
  snapshotCount: number;
  courseOfferingCount: number;
  latestReleasedAt: string | null;
};
import type { ReleasedSnapshot } from "./released-results-contract.mjs";
export function summarizeReleasedResults(snapshots: readonly ReleasedSnapshot[]): ReleasedResultsSummary;
