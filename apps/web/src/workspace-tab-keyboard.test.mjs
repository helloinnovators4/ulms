import { describe, it, expect } from "vitest";
import { getWorkspaceTabKeyboardTarget } from "./workspace-tab-keyboard.mjs";

describe("workspace tab keyboard navigation", () => {
  const tabs = ["overview", "mac", "mad"];
  it("moves right and left with wraparound", () => {
    expect(getWorkspaceTabKeyboardTarget(tabs, "mac", "ArrowRight")).toBe("mad");
    expect(getWorkspaceTabKeyboardTarget(tabs, "overview", "ArrowLeft")).toBe("mad");
  });
  it("supports Home and End", () => {
    expect(getWorkspaceTabKeyboardTarget(tabs, "mad", "Home")).toBe("overview");
    expect(getWorkspaceTabKeyboardTarget(tabs, "overview", "End")).toBe("mad");
  });
  it("ignores unsupported keys and unknown tabs", () => {
    expect(getWorkspaceTabKeyboardTarget(tabs, "mac", "Enter")).toBeUndefined();
    expect(getWorkspaceTabKeyboardTarget(tabs, "missing", "ArrowRight")).toBeUndefined();
    expect(getWorkspaceTabKeyboardTarget([], "mac", "Home")).toBeUndefined();
  });
});
