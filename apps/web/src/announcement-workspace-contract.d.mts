export type AnnouncementListItem = {
  id: string;
  tenantId: string;
  title: string;
  body: string;
  visibility: "INTERNAL" | "PUBLIC";
  audience: readonly { kind: "TENANT" | "ROLE" | "COHORT" | "USER"; tenantId: string; targetId?: string }[];
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "WITHDRAWN";
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  publishAt: string | null;
  publishedAt: string | null;
  withdrawnAt: string | null;
};
export function validateAnnouncementListResponse(
  value: unknown,
  tenantId: string
): Readonly<{
  items: readonly Readonly<AnnouncementListItem>[];
  page: Readonly<{ limit: number; offset: number; total: number; hasMore: boolean }>;
}>;
