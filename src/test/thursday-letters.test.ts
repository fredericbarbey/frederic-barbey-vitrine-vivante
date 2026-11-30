import { describe, expect, it } from "vitest";
import { MOBILE_MENU, THURSDAY_LETTERS_URL } from "@/config/site";

describe("Newsletter destination", () => {
  it("uses the supplied Thursday letters address", () => {
    expect(THURSDAY_LETTERS_URL).toBe("https://espace.formation-elearning.com/lettre-du-jeudi/");
  });
  it("replaces the old private letters menu destination", () => {
    expect(MOBILE_MENU.some((item) => item.href === THURSDAY_LETTERS_URL)).toBe(true);
    expect(MOBILE_MENU.map((item) => item.href)).not.toContain("/mails-prives/");
  });
});