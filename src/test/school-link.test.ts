import { describe, expect, it } from "vitest";

import { INTERNAL_MENU, MOBILE_MENU, SCHOOL_URL } from "@/config/site";

describe("Destination de l'école", () => {
  it("utilise formations-fredericbarbey.com", () => {
    expect(SCHOOL_URL).toBe("https://formations-fredericbarbey.com/");
  });

  it("est la destination dans les deux menus", () => {
    const mobile = MOBILE_MENU.find((item) => item.label === "L’école");
    const internal = INTERNAL_MENU.find((item) => item.label === "L’école");
    expect(mobile?.href).toBe(SCHOOL_URL);
    expect(internal?.href).toBe(SCHOOL_URL);
  });
});
