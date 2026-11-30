import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  send: vi.fn(),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: mocks.from },
}));

vi.mock("@/lib/email-templates/send-email", () => ({
  sendTemplateEmail: mocks.send,
}));

import { handleContactPost } from "@/routes/api/public/contact";

function contactRequest(fields: Record<string, string>, origin = "https://fredericbarbey.com") {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.set(key, value);
  return new Request("https://fredericbarbey.com/api/public/contact", {
    method: "POST",
    headers: { origin },
    body,
  });
}

function validFields() {
  return {
    "form_fields[name]": "Marie",
    "form_fields[email]": "marie@example.com",
    "form_fields[message]": "Bonjour, je souhaite un renseignement.",
  };
}

describe("Contact form route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.single.mockResolvedValue({ data: { id: "submission-123" }, error: null });
    mocks.insert.mockReturnValue({ select: () => ({ single: mocks.single }) });
    mocks.eq.mockResolvedValue({ error: null });
    mocks.update.mockReturnValue({ eq: mocks.eq });
    mocks.from.mockReturnValue({ insert: mocks.insert, update: mocks.update });
    mocks.send.mockResolvedValue({ sent: true });
  });

  it("stores first, then notifies the fixed recipient with the visitor as reply-to", async () => {
    const response = await handleContactPost(contactRequest(validFields()));

    expect(response.status).toBe(200);
    expect(mocks.insert).toHaveBeenCalledWith({
      name: "Marie",
      email: "marie@example.com",
      phone: null,
      message: "Bonjour, je souhaite un renseignement.",
      notification_status: "pending",
    });
    expect(mocks.send).toHaveBeenCalledWith("contact-notification", "", {
      templateData: {
        name: "Marie",
        email: "marie@example.com",
        phone: "",
        message: "Bonjour, je souhaite un renseignement.",
      },
      replyTo: "marie@example.com",
      idempotencyKey: "contact-notification-submission-123",
    });
    expect(mocks.single.mock.invocationCallOrder[0]!).toBeLessThan(mocks.send.mock.invocationCallOrder[0]!);
    expect(mocks.update).toHaveBeenCalledWith({ notification_status: "sent", notification_error: null });
  });

  it("stores an optional phone when provided", async () => {
    await handleContactPost(contactRequest({ ...validFields(), "form_fields[phone]": "06 12 34 56 78" }));
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ phone: "06 12 34 56 78" }));
  });

  it("silently rejects a filled honeypot without storing or sending", async () => {
    const response = await handleContactPost(contactRequest({ ...validFields(), "form_fields[website]": "robot.example" }));
    expect(response.status).toBe(200);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("rejects a cross-origin submission without storing or sending", async () => {
    const response = await handleContactPost(contactRequest(validFields(), "https://example.org"));
    expect(response.status).toBe(403);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("rejects invalid input before storing or sending", async () => {
    const response = await handleContactPost(contactRequest({ ...validFields(), "form_fields[email]": "invalide" }));
    expect(response.status).toBe(400);
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("keeps the stored message and records the failure when notification fails", async () => {
    mocks.send.mockRejectedValue(Object.assign(new Error("not verified"), { code: "domain_not_verified" }));
    const response = await handleContactPost(contactRequest(validFields()));
    expect(response.status).toBe(503);
    expect(mocks.insert).toHaveBeenCalledOnce();
    expect(mocks.update).toHaveBeenCalledWith({ notification_status: "failed", notification_error: "domain_not_verified" });
  });
});
