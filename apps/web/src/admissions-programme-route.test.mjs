import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("admissions programme discovery matches its tenant-scoped API route and projection", async () => {
  const workspace = await readFile(new URL("./AdmissionsWorkspace.tsx", import.meta.url), "utf8");
  const controller = await readFile(new URL("../../api/src/admissions/admissions.controller.ts", import.meta.url), "utf8");
  const service = await readFile(new URL("../../api/src/admissions/admissions.service.ts", import.meta.url), "utf8");

  assert.match(workspace, /\/admissions\/programs\?limit=100/);
  assert.match(controller, /@Controller\('admissions'\)[\s\S]*@Get\('programs'\)[\s\S]*this\.admissions\.listPrograms/);
  assert.match(service, /this\.programs\.find\(\{ resourceType: 'program', status: 'ACTIVE' \}\)/);
  assert.match(service, /resourceType: 'academic_program'[\s\S]*resourceId: program\.resourceId[\s\S]*displayName:[\s\S]*status: 'active'/);
  assert.match(workspace, /isAcademicProgramList\(programResult\.value\)/);
});
