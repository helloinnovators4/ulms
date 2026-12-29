import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CourseOfferingWorkspace from "./CourseOfferingWorkspace";

afterEach(() => cleanup());

describe("course register filter accessibility", () => {
  it("announces verified counts and provides a clear-filters action", async () => {
    const course = {
      _id: "course-1", tenantId: "tenant-1", code: "CS101", title: "Computing",
      credits: 3, status: "active", version: 1, createdBy: "registrar-1", updatedBy: "registrar-1",
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    };
    const request = vi.fn(async (path: string) => {
      if (path.includes("/academic/courses")) return { items: [course], limit: 100 };
      if (path.includes("/academic/course-offerings")) return { items: [], limit: 100 };
      if (path.includes("/academic/calendars")) return { items: [], limit: 100 };
      if (path.includes("/academic/organizations")) return { items: [], limit: 100 };
      throw new Error("Unexpected request");
    });
    render(<CourseOfferingWorkspace request={request as never} />);
    const search = await screen.findByRole("searchbox", { name: "Search academic courses" });
    await waitFor(() => expect(screen.getByText("Showing 1 of 1 tenant courses")).toBeTruthy());
    fireEvent.change(search, { target: { value: "not-a-course" } });
    expect(screen.getByText("Showing 0 of 1 tenant courses")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByText("Showing 1 of 1 tenant courses")).toBeTruthy();
  });
});
