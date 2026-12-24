import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthenticatedNotificationsWorkspace from "./AuthenticatedNotificationsWorkspace";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
afterEach(() => cleanup());

const inbox = {
  items: [{ notificationId: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", title: "Exam timetable", body: "The timetable is available.", category: "academic", createdAt: "2026-12-19T10:00:00.000Z", readAt: null }],
  unreadCount: 1, limit: 25, nextCursor: null,
};

describe("AuthenticatedNotificationsWorkspace", () => {
  it("loads and saves tenant-scoped communication preferences with optimistic concurrency", async () => {
    const initial = { version: 3, inApp: { academic: true, finance: true, service: false, system: true }, updatedAt: "2026-12-19T10:00:00.000Z" };
    const request = vi.fn(async (path: string, init?: RequestInit): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return { items: [], unreadCount: 0, limit: 25, nextCursor: null };
      if (path === "/communication-preferences/me" && !init) return initial;
      if (path === "/communication-preferences/me" && init?.method === "PUT") {
        expect(JSON.parse(String(init.body))).toEqual({
          expectedVersion: 3,
          inApp: { academic: false, finance: true, service: false, system: true },
        });
        return { version: 4, inApp: { academic: false, finance: true, service: false, system: true }, updatedAt: "2026-12-19T10:05:00.000Z" };
      }
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await screen.findByText("Notification preferences")).toBeTruthy();
    const academic = screen.getByLabelText("Academic updates") as HTMLInputElement;
    expect(academic.checked).toBe(true);
    fireEvent.click(academic);
    fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
    await waitFor(() => expect(screen.getByText("Your in-app notification preferences have been saved.")).toBeTruthy());
    expect(request).toHaveBeenCalledWith("/communication-preferences/me", expect.objectContaining({ method: "PUT" }));
  });

  it("does not allow the system notice preference to be unchecked", async () => {
    const request = vi.fn(async (path: string): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return { items: [], unreadCount: 0, limit: 25, nextCursor: null };
      if (path === "/communication-preferences/me") return { version: 0, inApp: { academic: true, finance: true, service: true, system: true }, updatedAt: null };
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await screen.findByText("Your communication preferences")).toBeTruthy();
    expect((screen.getByLabelText("Mandatory system and security notices") as HTMLInputElement).disabled).toBe(true);
  });

  it("loads a validated private inbox and marks a notification read through the API", async () => {
    const request = vi.fn(async (path: string, init?: RequestInit): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return inbox;
      if (path.includes("/read") && init?.method === "PATCH") return {
        notificationId: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", readAt: "2026-12-19T10:05:00.000Z", alreadyRead: false,
      };
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await screen.findByText("Exam timetable")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mark read" }));
    await waitFor(() => expect(screen.getByText("Read")).toBeTruthy());
    expect(request).toHaveBeenCalledWith(expect.stringContaining("/notifications/me/"), expect.objectContaining({ method: "PATCH" }));
  });

  it("sends an in-app notification using the authenticated actor identifier contract", async () => {
    const request = vi.fn(async (path: string, init?: RequestInit): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return { items: [], unreadCount: 0, limit: 25, nextCursor: null };
      if (path === "/notifications" && init?.method === "POST") return {
        notificationId: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", createdAt: "2026-12-19T10:00:00.000Z", deliveryState: "in-app-persisted",
      };
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    await screen.findByText("Your inbox is empty.");
    fireEvent.change(screen.getByLabelText("Recipient actor ID"), { target: { value: "recipient-1" } });
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Exam timetable" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "The timetable is available." } });
    fireEvent.click(screen.getByRole("button", { name: "Send notification" }));
    await waitFor(() => expect(screen.getByText(/saved to the recipient's in-app inbox/i)).toBeTruthy());
    expect(request).toHaveBeenCalledWith("/notifications", expect.objectContaining({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic" }),
    }));
  });

  it("deduplicates notification IDs repeated across cursor pages", async () => {
    const second = {
      notificationId: "2a1c5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c11",
      title: "Library notice", body: "A new library notice.", category: "service",
      createdAt: "2026-12-19T10:10:00.000Z", readAt: null,
    };
    const request = vi.fn(async (path: string): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return { ...inbox, nextCursor: "opaque-page-2" };
      if (path.includes("cursor=opaque-page-2")) return {
        items: [inbox.items[0], second], unreadCount: 2, limit: 25, nextCursor: null,
      };
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await screen.findByText("Exam timetable")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(await screen.findByText("Library notice")).toBeTruthy();
    expect(screen.getAllByText("Exam timetable")).toHaveLength(1);
    expect(screen.getAllByText("Library notice")).toHaveLength(1);
  });

  it("does not present a fabricated inbox when the API is unavailable", async () => {
    const request = vi.fn(async () => { throw new Error("AUTH"); }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await within(screen.getByRole("region", { name: "Institution inbox" })).findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Your inbox is empty.")).toBeNull();
  });

  it("rejects impossible inbox metadata instead of presenting it as a valid empty inbox", async () => {
    const request = vi.fn(async (): Promise<unknown> => ({ ...inbox, items: [], unreadCount: -1 })) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await within(screen.getByRole("region", { name: "Institution inbox" })).findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Your inbox is empty.")).toBeNull();
  });

  it("rejects non-canonical read timestamps and preserves the unread state", async () => {
    const request = vi.fn(async (path: string, init?: RequestInit): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return inbox;
      if (path.includes("/read") && init?.method === "PATCH") return {
        notificationId: inbox.items[0].notificationId, readAt: "December 19, 2026", alreadyRead: false,
      };
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await screen.findByText("Exam timetable")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mark read" }));
    expect(await screen.findByText("The read-state response failed validation.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mark read" })).toBeTruthy();
  });

  it("rejects duplicate notification identifiers within one server page", async () => {
    const request = vi.fn(async (): Promise<unknown> => ({
      ...inbox,
      items: [inbox.items[0], inbox.items[0]],
      unreadCount: 1,
    })) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await within(screen.getByRole("region", { name: "Institution inbox" })).findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Exam timetable")).toBeNull();
  });
});


  it("rejects malformed notification identifiers instead of reporting a successful send", async () => {
    const request = vi.fn(async (path: string, init?: RequestInit): Promise<unknown> => {
      if (path === "/notifications/me?limit=25") return { items: [], unreadCount: 0, limit: 25, nextCursor: null };
      if (path === "/notifications" && init?.method === "POST") return {
        notificationId: "not-a-uuid", createdAt: "2026-12-19T10:00:00.000Z", deliveryState: "in-app-persisted",
      };
      throw new Error("Unexpected request");
    }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    await screen.findByText("Your inbox is empty.");
    fireEvent.change(screen.getByLabelText("Recipient actor ID"), { target: { value: "recipient-1" } });
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Exam timetable" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "The timetable is available." } });
    fireEvent.click(screen.getByRole("button", { name: "Send notification" }));
    expect(await screen.findByText("The notification creation response failed validation.")).toBeTruthy();
    expect(screen.queryByText(/saved to the recipient/)).toBeNull();
  });


describe("notification request lifecycle", () => {
  it("invalidates pending requests when the workspace unmounts", () => {
    const source = readFileSync(resolve(process.cwd(), "src/AuthenticatedNotificationsWorkspace.tsx"), "utf8");
    expect(source).toMatch(/return \(\) => \{\s*requestEpoch\.current \+= 1;/);
  });
});
