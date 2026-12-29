import { test, expect } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

test("admissions programme discovery matches its tenant-scoped API route and projection", async () => {
  const workspace = await readFile(resolve(process.cwd(), "src/AdmissionsWorkspace.tsx"), "utf8");
  const controller = await readFile(resolve(process.cwd(), "../api/src/admissions/admissions.controller.ts"), "utf8");
  const service = await readFile(resolve(process.cwd(), "../api/src/admissions/admissions.service.ts"), "utf8");

  expect(workspace).toMatch(/\/admissions\/programs\?limit=100/);
  expect(controller).toMatch(/@Controller\('admissions'\)[\s\S]*@Get\('programs'\)[\s\S]*this\.admissions\.listPrograms/);
  expect(service).toMatch(/this\.programs\.find\(\{ resourceType: 'program', status: 'ACTIVE' \}\)/);
  expect(service).toMatch(/resourceType: 'academic_program'[\s\S]*resourceId: program\.resourceId[\s\S]*displayName:[\s\S]*status: 'active'/);
  expect(workspace).toMatch(/isAcademicProgramList\(programResult\.value\)/);
});
