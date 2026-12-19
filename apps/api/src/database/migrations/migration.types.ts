import { ClientSession, Db } from "mongodb";

export interface UlmsMigration {
  readonly version: string;
  readonly name: string;
  readonly checksum: string;
  readonly transactional?: boolean;
  up(database: Db, session?: ClientSession): Promise<void>;
}
