import { describe, expect, it } from "vitest";
import { contactSubmissionSchema } from "@/lib/contact-validation";

const validSubmission = {
  name: "Marie",
  email: "marie@example.com",
  message: "Bonjour, je souhaite un renseignement.",
};

describe("Contact submission validation", () => {
  it("accepts a name, a valid email and a message without a phone", () => {
    const result = contactSubmissionSchema.parse(validSubmission);
    expect(result.name).toBe("Marie");
    expect(result.email).toBe("marie@example.com");
    expect(result.phone).toBeUndefined();
  });

  it("keeps a phone when the visitor provides one", () => {
    const result = contactSubmissionSchema.parse({ ...validSubmission, phone: "06 12 34 56 78" });
    expect(result.phone).toBe("06 12 34 56 78");
  });

  it("rejects a missing name", () => {
    expect(contactSubmissionSchema.safeParse({ ...validSubmission, name: "" }).success).toBe(false);
  });

  it("rejects an invalid visitor email", () => {
    expect(contactSubmissionSchema.safeParse({ ...validSubmission, email: "invalide" }).success).toBe(false);
  });

  it("rejects an empty message", () => {
    expect(contactSubmissionSchema.safeParse({ ...validSubmission, message: "   " }).success).toBe(false);
  });
});
