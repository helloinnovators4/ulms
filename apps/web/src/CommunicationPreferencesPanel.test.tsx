import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommunicationPreferencesPanel } from "./CommunicationPreferencesPanel";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
afterEach(() => cleanup());

const defaults = { version: 0, inApp: { academic: true, finance: true, service: true, system: true }, updatedAt: null };

describe("CommunicationPreferencesPanel", () => {
  it("loads tenant-scoped preferences and keeps mandatory system notices enabled", async () => {
    const request = vi.fn(async (path: string): Promise<unknown> => {
      if (path === "/communication-preferences/me") return defaults;
      throw new Error("Unexpected request");
    });
    render(<CommunicationPreferencesPanel request={request as unknown as ApiRequest} />);
    expect(await screen.findByText(/mandatory system and security notices/i)).toBeTruthy();
    expect((screen.getByLabelText(/mandatory system and security notices/i) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByLabelText(/mandatory system and security notices/i)).toHaveProperty("disabled", true);
    expect(request).toHaveBeenCalledWith("/communication-preferences/me");
  });

  it("saves a complete preference matrix with the expected version", async () => {
    const request = vi.fn(async (path: string, init?: RequestInit): Promise<unknown> => {
      if (path === "/communication-preferences/me" && !init) return defaults;
      if (path === "/communication-preferences/me" && init?.method === "PUT") return {
        version: 1, inApp: { academic: false, finance: true, service: true, system: true },
        updatedAt: "2026-12-24T08:00:00.000Z",
      };
      throw new Error("Unexpected request");
    });
    render(<CommunicationPreferencesPanel request={request as unknown as ApiRequest} />);
    const academic = await screen.findByLabelText("Academic updates") as HTMLInputElement;
    fireEvent.click(academic);
    fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(await screen.findByText(/preferences have been saved/i)).toBeTruthy();
    expect(request).toHaveBeenCalledWith("/communication-preferences/me", expect.objectContaining({
      method: "PUT",
      body: JSON.stringify({
        expectedVersion: 0,
        inApp: { academic: false, finance: true, service: true, system: true },
      }),
    }));
  });

  it("does not overwrite the current tenant after an earlier tenant request resolves late", async () => {
    let resolveFirst: ((value: unknown) => void) | undefined;
    let calls = 0;
    const request = vi.fn((path: string): Promise<unknown> => {
      if (path !== "/communication-preferences/me") throw new Error("Unexpected request");
      calls += 1;
      if (calls === 1) return new Promise(resolve => { resolveFirst = resolve; });
      return Promise.resolve({
        version: 2, inApp: { academic: false, finance: false, service: true, system: true },
        updatedAt: "2026-12-24T08:00:00.000Z",
      });
    });
    render(<CommunicationPreferencesPanel request={request as unknown as ApiRequest} />);
    window.dispatchEvent(new Event("ulms:tenant-context-changed"));
    await waitFor(() => expect((screen.getByLabelText("Academic updates") as HTMLInputElement).checked).toBe(false));
    resolveFirst?.(defaults);
    await waitFor(() => expect((screen.getByLabelText("Academic updates") as HTMLInputElement).checked).toBe(false));
  });

  it("does not offer external channel controls or invent availability", async () => {
    const request = vi.fn(async (): Promise<unknown> => defaults);
    render(<CommunicationPreferencesPanel request={request as unknown as ApiRequest} />);
    await screen.findByLabelText("Academic updates");
    expect(screen.queryByLabelText(/email/i)).toBeNull();
    expect(screen.queryByLabelText(/push/i)).toBeNull();
    expect(screen.queryByLabelText(/sms/i)).toBeNull();
  });
});
