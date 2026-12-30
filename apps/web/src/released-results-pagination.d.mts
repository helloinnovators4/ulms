import type { ReleasedSnapshot } from "./released-results-contract.mjs";
export function containsDuplicateSnapshotIds(existingIds: ReadonlySet<string>, incomingItems: readonly ReleasedSnapshot[]): boolean;
