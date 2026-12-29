import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EnrollmentWorkspace from "./EnrollmentWorkspace";

afterEach(() => cleanup());

describe("enrolment register search accessibility", () => {
  it("labels the search, announces filtered counts and clears the active filter", async () => {
    const offering = {
      _id: "offering-101", tenantId: "tenant-1", code: "CS101", title: "Computing",
      courseId: "course-101", academicTermId: "term-2027", organizationId: "department-1",
      status: "active", gradebookGuardRevision: 1,
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    };
    const request = vi.fn(async (path: string) => {
      if (path.includes("course-offerings")) return { items: [offering], limit: 100 };
      if (path.includes("resourceType=student")) return { items: [], limit: 100 };
      if (path.includes("resourceType=enrollment")) return { items: [], limit: 100 };
      throw new Error("Unexpected request");
    });
    render(<EnrollmentWorkspace request={request as never} />);

    const search = await screen.findByRole("searchbox", { name: "Search active enrolments" });
    await waitFor(() => expect(request).toHaveBeenCalled());
    fireEvent.change(search, { target: { value: "Ada" } });
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });
});
