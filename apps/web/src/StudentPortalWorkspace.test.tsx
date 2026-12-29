import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { workspaceGroups } from "./WorkspaceNavigation";
import { STUDENT_PORTAL_DESTINATIONS, StudentPortalWorkspace } from "./StudentPortalWorkspace";

afterEach(() => cleanup());

describe("student portal workspace navigation", () => {
  it("uses only registered workspace destinations", () => {
    const registered = new Set(workspaceGroups.flatMap(group => group.items.map(item => item.id)));
    const ids = STUDENT_PORTAL_DESTINATIONS.map(item => item.id);
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect([...registered].map(String)).toContain(id);
  });

  it("routes each destination through the registered workspace callback", () => {
    const onNavigate = vi.fn();
    render(<StudentPortalWorkspace onNavigate={onNavigate} />);
    for (const destination of STUDENT_PORTAL_DESTINATIONS) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(destination.label, "i") }));
      expect(onNavigate).toHaveBeenLastCalledWith(destination.id);
    }
    expect(onNavigate).toHaveBeenCalledTimes(STUDENT_PORTAL_DESTINATIONS.length);
  });

  it("marks only existing student records and released results as partially connected", () => {
    const partialIds = STUDENT_PORTAL_DESTINATIONS.filter(item => item.readiness === "partial").map(item => item.id);
    expect(partialIds.sort()).toEqual(["notifications", "student-records", "student-results"]);
    render(<StudentPortalWorkspace onNavigate={() => undefined} />);
    expect(screen.getAllByText("Planned · not yet operational")).toHaveLength(7);
    expect(screen.getByText(/do not imply an available backend workflow/i)).toBeTruthy();
  });

  it("is reachable through the application shell", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /student portal/i }));
    expect(screen.getByRole("heading", { name: "Student portal" })).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Student portal" })).getByRole("button", { name: /my released results/i })).toBeTruthy();
  });
});
