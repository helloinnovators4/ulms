export type ReleasedResultExportItem = {
  weightedPercentage: number;
  grade?: string;
  gradePoint?: number;
};
export type ReleasedResultExportSnapshot = {
  courseOfferingId: string;
  release: { releasedAt: string; releaseVersion: number; releaseEventId: string };
  gradingScheme: { name: string; version: number } | null;
  assessmentCount: number;
  items: ReleasedResultExportItem[];
  snapshotId: string;
  sourceHash: string;
};
export function releasedResultsToCsv(snapshots: ReleasedResultExportSnapshot[]): string;
export function releasedResultsFilename(date?: Date): string;
