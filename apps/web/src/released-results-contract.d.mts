export type ReleasedSnapshot = {
  snapshotId: string;
  courseOfferingId: string;
  assessmentIds: string[];
  assessmentCount: number;
  gradingScheme: { gradingSchemeId: string; version: number; name: string } | null;
  items: { enrollmentId: string; weightedPercentage: number; grade?: string; gradePoint?: number }[];
  createdAt: string;
  sourceHash: string;
  release: { releaseEventId: string; releaseVersion: number; releasedAt: string };
};
export type ReleasedHistory = { items: ReleasedSnapshot[]; limit: 100; hasMore: boolean; nextCursor: string | null };
export function isReleasedHistory(value: unknown): value is ReleasedHistory;
