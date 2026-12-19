import { createHash } from "node:crypto";
import { UlmsMigration } from "./migration.types";

type MigrationInput = Omit<UlmsMigration, "checksum">;

export function defineMigration(input: MigrationInput): UlmsMigration {
  const checksum = createHash("sha256").update(input.up.toString()).digest("hex");
  return Object.freeze({ ...input, checksum });
}
