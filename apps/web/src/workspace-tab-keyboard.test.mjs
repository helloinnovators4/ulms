import { describe, it, expect } from "vitest";
import { getWorkspaceTabKeyboardTarget, getWorkspaceTabCloseFocusTarget } from "./workspace-tab-keyboard.mjs";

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

describe("workspace tab close focus", () => {
  it("moves focus to the adjacent tab when the active tab closes", () => {
  const tabs = ["overview", "mac", "mad"];
  expect(getWorkspaceTabCloseFocusTarget(tabs, "mac", "mac")).toBe("mad");
  expect(getWorkspaceTabCloseFocusTarget(tabs, "mad", "mad")).toBe("mac");
  expect(getWorkspaceTabCloseFocusTarget(tabs, "mad", "mac")).toBe("mad");
  expect(getWorkspaceTabCloseFocusTarget(tabs, "mac", "missing")).toBeUndefined();
  expect(getWorkspaceTabCloseFocusTarget(["mac"], "mac", "mac")).toBeUndefined();
  expect(getWorkspaceTabCloseFocusTarget([], "mac", "mac")).toBeUndefined();
    });
   });
});
