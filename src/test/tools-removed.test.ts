import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { INTERNAL_MENU, MOBILE_MENU } from "@/config/site";
import { sitemapStaticPaths } from "@/lib/sitemap";

const TOOLS_PATH = "/outils-pratiques/";

describe("Outils pratiques retirés", () => {
  it("n'apparaît dans aucun menu", () => {
    expect(MOBILE_MENU.map((item) => item.href)).not.toContain(TOOLS_PATH);
    expect(INTERNAL_MENU.map((item) => item.href)).not.toContain(TOOLS_PATH);
  });

  it("n'apparaît pas dans le plan du site", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).not.toContain(TOOLS_PATH);
  });
});
