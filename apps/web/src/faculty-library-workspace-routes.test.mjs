import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const app = readFileSync(resolve(process.cwd(), "src/App.tsx"), "utf8");
const navigation = readFileSync(resolve(process.cwd(), "src/WorkspaceNavigation.tsx"), "utf8");

describe("authenticated library and faculty workspace routes", () => {
  it("mounts the existing library workspace with the authenticated request helper", () => {
    expect(app).toContain("import LibraryWorkspace from './LibraryWorkspace'");
    expect(app).toContain("case 'library': activeWorkspace = <LibraryWorkspace request={request} />");
  });

  it("does not mount the staff profile UI until the companion people API is available", () => {
    expect(app).not.toContain("StaffProfileWorkspace");
    expect(navigation).toContain("companion authenticated people-profile API and staff-resource provisioning are not yet integrated");
  });

  it("mounts the faculty role workspace without bypassing registered workspace routes", () => {
    expect(app).toContain("import FacultyWorkspace from './FacultyWorkspace'");
    expect(app).toContain("case 'faculty-portal': activeWorkspace = <FacultyWorkspace");
    for (const destination of ["learning-content", "assessments", "academic-structure", "student-records", "transcripts"]) {
      expect(navigation).toContain("'" + destination + "'");
    }
  });

  it("registers faculty as a foundation-only role workspace", () => {
    expect(navigation).toContain("'faculty-portal'");
    expect(navigation).toContain("label: 'Faculty workspace'");
    expect(navigation).toContain("full faculty lifecycle and live acceptance remain in progress");
  });

  it("keeps the library status honest about remaining lifecycle gaps", () => {
    expect(navigation).toContain("circulation, lending, returns, holds and digital collection delivery remain unimplemented");
  });
});
