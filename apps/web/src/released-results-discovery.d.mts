import type { ReleasedSnapshot } from "./released-results-contract.mjs";
export type ReleasedResultsSort = "newest" | "oldest";
export function discoverReleasedSnapshots<T extends ReleasedSnapshot>(snapshots: readonly T[], query?: string, sort?: ReleasedResultsSort | string): T[];
