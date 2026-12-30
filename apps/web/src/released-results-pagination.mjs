export function containsDuplicateSnapshotIds(existingIds, incomingItems) {
  if (!(existingIds instanceof Set) || !Array.isArray(incomingItems)) return true;
  const incomingIds = new Set();
  for (const item of incomingItems) {
    if (!item || typeof item.snapshotId !== "string" || existingIds.has(item.snapshotId) || incomingIds.has(item.snapshotId)) {
      return true;
    }
    incomingIds.add(item.snapshotId);
  }
  return false;
}
