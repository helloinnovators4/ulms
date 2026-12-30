const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

export function isReleasedHistory(value) {
  if (!value || typeof value !== "object") return false;
  const page = value;
  if (page.limit !== 100 || typeof page.hasMore !== "boolean" ||
      (page.nextCursor !== null && (typeof page.nextCursor !== "string" || !UUID.test(page.nextCursor))) ||
      page.hasMore !== (page.nextCursor !== null) || !Array.isArray(page.items) ||
      page.items.length > 100) return false;
  const snapshots = page.items;
  return snapshots.every(raw => {
    if (!raw || typeof raw !== "object") return false;
    const item = raw;
    if (typeof item.snapshotId !== "string" || !UUID.test(item.snapshotId) ||
        typeof item.courseOfferingId !== "string" || !IDENTIFIER.test(item.courseOfferingId) ||
        !Array.isArray(item.assessmentIds) || item.assessmentIds.length < 1 ||
        item.assessmentIds.length > 200 ||
        !item.assessmentIds.every(id => typeof id === "string" && UUID.test(id)) ||
        typeof item.assessmentCount !== "number" || !Number.isInteger(item.assessmentCount) ||
        item.assessmentCount !== item.assessmentIds.length ||
        typeof item.createdAt !== "string" || !Number.isFinite(Date.parse(item.createdAt)) ||
        typeof item.sourceHash !== "string" || !/^[a-f0-9]{64}$/.test(item.sourceHash) ||
        !Array.isArray(item.items) || item.items.length < 1 || item.items.length > 200 ||
        "studentResourceId" in item || !item.release || typeof item.release !== "object") return false;
    if (item.gradingScheme !== null) {
      if (!item.gradingScheme || typeof item.gradingScheme !== "object") return false;
      const scheme = item.gradingScheme;
      if (typeof scheme.gradingSchemeId !== "string" || !UUID.test(scheme.gradingSchemeId) ||
          typeof scheme.version !== "number" || !Number.isInteger(scheme.version) || scheme.version < 1 ||
          typeof scheme.name !== "string" || !scheme.name.trim() || scheme.name.length > 120) return false;
    }
    const release = item.release;
    if (typeof release.releaseEventId !== "string" || !UUID.test(release.releaseEventId) ||
        typeof release.releaseVersion !== "number" || !Number.isInteger(release.releaseVersion) ||
        release.releaseVersion < 1 || typeof release.releasedAt !== "string" ||
        !Number.isFinite(Date.parse(release.releasedAt))) return false;
    return item.items.every(rawResult => {
      if (!rawResult || typeof rawResult !== "object") return false;
      const result = rawResult;
      return typeof result.enrollmentId === "string" && IDENTIFIER.test(result.enrollmentId) &&
        typeof result.weightedPercentage === "number" && Number.isFinite(result.weightedPercentage) &&
        result.weightedPercentage >= 0 && result.weightedPercentage <= 100 &&
        (result.grade === undefined || (typeof result.grade === "string" &&
          !!result.grade.trim() && result.grade.length <= 16)) &&
        (result.gradePoint === undefined || (typeof result.gradePoint === "number" &&
          Number.isFinite(result.gradePoint) && result.gradePoint >= 0 && result.gradePoint <= 10)) &&
        !("studentResourceId" in result);
    });
  }) && new Set(snapshots.map(item => item.snapshotId)).size === snapshots.length;
}
