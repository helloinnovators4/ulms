import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthenticatedNotificationsWorkspace from "./AuthenticatedNotificationsWorkspace";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
afterEach(() => cleanup());

const inbox = {
  items: [{ notificationId: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", title: "Exam timetable", body: "The timetable is available.", category: "academic", createdAt: "2026-12-19T10:00:00.000Z", readAt: null }],
  unreadCount: 1, limit: 25, nextCursor: null,
};

describe("AuthenticatedNotificationsWorkspace", () => {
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

  it("does not present a fabricated inbox when the API is unavailable", async () => {
    const request = vi.fn(async () => { throw new Error("AUTH"); }) as unknown as ApiRequest;
    render(<AuthenticatedNotificationsWorkspace request={request} />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Your inbox is empty.")).toBeNull();
  });
});
