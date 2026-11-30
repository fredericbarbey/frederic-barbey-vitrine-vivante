import { describe, expect, it } from "vitest";
import { template } from "@/lib/email-templates/contact-notification";

describe("Contact notification settings", () => {
  it("always notifies Frédéric’s fixed contact address", () => {
    expect(template.to).toBe("contact@fredericbarbey.com");
  });

  it("uses the approved subject", () => {
    expect(template.subject).toBe("Nouveau message du site Frédéric Barbey");
  });
});
