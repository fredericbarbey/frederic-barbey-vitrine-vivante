import { describe, expect, it } from "vitest";
import { canLoadOriginalTracking } from "@/lib/original-tracking";

describe("Original tracking domain and permission boundaries", () => {
  it("permits the exact original domain with approved consent", () => {
    expect(canLoadOriginalTracking("fredericbarbey.com", true)).toBe(true);
  });
  it("permits the exact www original domain with approved consent", () => {
    expect(canLoadOriginalTracking("www.fredericbarbey.com", true)).toBe(true);
  });
  it("blocks the provisional published address even with consent", () => {
    expect(canLoadOriginalTracking("frederic-barbey-vitrine-vivante.lovable.app", true)).toBe(false);
  });
  it("blocks the editor preview even with consent", () => {
    expect(canLoadOriginalTracking("id-preview--2f6b4a7d-088c-47f5-be6c-86fd74bffcc2.lovable.app", true)).toBe(false);
  });
  it("blocks local previews even with consent", () => {
    expect(canLoadOriginalTracking("localhost", true)).toBe(false);
  });
  it("blocks subdomains and deceptive domain suffixes", () => {
    expect(canLoadOriginalTracking("test.fredericbarbey.com", true)).toBe(false);
    expect(canLoadOriginalTracking("fredericbarbey.com.example.org", true)).toBe(false);
  });
  it("blocks an original-domain visit until consent is resolved", () => {
    expect(canLoadOriginalTracking("fredericbarbey.com", false)).toBe(false);
  });
  it("blocks tracking when the browser signals refusal", () => {
    expect(canLoadOriginalTracking("www.fredericbarbey.com", true, true)).toBe(false);
  });
});