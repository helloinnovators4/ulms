export type ActivityResponse = {
  items: Array<{
    eventId: string;
    eventType: string;
    aggregateType: string;
    aggregateId: string;
    occurredAt: string;
  }>;
  limit: number;
  nextCursor: string | null;
};

export function isActivityResponse(value: unknown): value is ActivityResponse;
