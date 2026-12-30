export function summarizeReleasedResults(snapshots) {
  if (!Array.isArray(snapshots)) {
    throw new TypeError("Released result snapshots must be an array.");
  }
  const offerings = new Set();
  let latestTimestamp = Number.NEGATIVE_INFINITY;
  let latestReleasedAt = null;
  for (const snapshot of snapshots) {
    if (!snapshot || typeof snapshot.courseOfferingId !== "string" ||
        !snapshot.release || typeof snapshot.release.releasedAt !== "string") {
      throw new TypeError("A released result snapshot is invalid.");
    }
    offerings.add(snapshot.courseOfferingId);
    const timestamp = Date.parse(snapshot.release.releasedAt);
    if (!Number.isFinite(timestamp)) {
      throw new TypeError("A released result timestamp is invalid.");
    }
    if (timestamp > latestTimestamp) {
      latestTimestamp = timestamp;
      latestReleasedAt = new Date(timestamp).toISOString();
    }
  }
  return {
    snapshotCount: snapshots.length,
    courseOfferingCount: offerings.size,
    latestReleasedAt
  };
}
