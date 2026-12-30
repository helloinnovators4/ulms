const HEADERS = [
  "courseOfferingId", "releasedAt", "releaseVersion", "gradingScheme",
  "assessmentCount", "weightedPercentage", "grade", "gradePoint",
  "snapshotId", "releaseEventId", "sourceHash"
];

function csvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  // Spreadsheet programs may execute cells beginning with formula markers.
  // eslint-disable-next-line no-control-regex
  if (/^[\u0000-\u0020]*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function releasedResultsToCsv(snapshots) {
  if (!Array.isArray(snapshots)) throw new TypeError("Released result snapshots must be an array.");
  const rows = [HEADERS];
  for (const snapshot of snapshots) {
    if (!snapshot || typeof snapshot !== "object" || !snapshot.release ||
        !Array.isArray(snapshot.items)) {
      throw new TypeError("A released result snapshot is invalid.");
    }
    for (const result of snapshot.items) {
      rows.push([
        snapshot.courseOfferingId,
        snapshot.release.releasedAt,
        snapshot.release.releaseVersion,
        snapshot.gradingScheme?.name ?? "",
        snapshot.assessmentCount,
        result.weightedPercentage,
        result.grade ?? "",
        result.gradePoint ?? "",
        snapshot.snapshotId,
        snapshot.release.releaseEventId,
        snapshot.sourceHash
      ]);
    }
  }
  return "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export function releasedResultsFilename(date = new Date()) {
  const stamp = date.toISOString().slice(0, 10);
  return "ulms-released-results-" + stamp + ".csv";
}
