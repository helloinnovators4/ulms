import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import StudentCourseRegistrationWorkspace from "./StudentCourseRegistrationWorkspace";

afterEach(() => cleanup());

describe("student course registration search accessibility", () => {
  it("announces verified offering counts and exposes a clear-search action", async () => {
    const offering = {
      _id: "offering-101", tenantId: "tenant-1", code: "CS101", title: "Computing",
      courseId: "course-101", academicTermId: "term-2027", organizationId: "department-1",
      status: "active", gradebookGuardRevision: 1,
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    };
    const request = vi.fn(async (path: string) => {
      if (path.includes("available-offerings")) return { items: [offering], limit: 100 };
      if (path === "/academic/enrollments/me") return { items: [], limit: 100 };
      throw new Error("Unexpected request");
    });
    render(<StudentCourseRegistrationWorkspace request={request as never} />);

    const search = await screen.findByRole("searchbox", { name: "Find a course offering" });
    await waitFor(() => expect(screen.getByText("Showing 1 of 1 eligible course offering(s)")).toBeTruthy());
    fireEvent.change(search, { target: { value: "not-a-course" } });
    expect(screen.getByText("Showing 0 of 1 eligible course offering(s)")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByText("Showing 1 of 1 eligible course offering(s)")).toBeTruthy();
  });
});
