import type { Document } from 'mongodb';

export interface NewOutboxEvent {
  readonly eventType: string;
  readonly schemaVersion: number;
  readonly aggregateType: string;
  readonly aggregateId: string;
  readonly payload: Document;
}
