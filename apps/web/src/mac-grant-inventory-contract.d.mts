export type PlatformAdminGrantInventoryRecord = {
  actorId: string;
  permission: string;
  status: "ACTIVE" | "SUSPENDED" | "REVOKED";
  validFrom: string;
  validUntil: string;
  grantedBy: string;
  grantReference: string;
};
export function isPlatformAdminGrantInventory(value: unknown, expectedLimit: number, expectedOffset: number): boolean;
export function nextGrantOffset(offset: number, limit: number, itemCount: number): number | null;
