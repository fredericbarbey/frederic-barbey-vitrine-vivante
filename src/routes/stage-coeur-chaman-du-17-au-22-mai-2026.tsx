import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/stage-coeur-chaman-du-17-au-22-mai-2026.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/stage-coeur-chaman-du-17-au-22-mai-2026")({
  staticData: { sitemap: true },
  head: () => pageHead("Stage Coeur Chaman en mai 2026 - Frédéric Barbey", "COEUR CHAMAN - Stage Chamanique & Transpersonnel", "/stage-coeur-chaman-du-17-au-22-mai-2026/"),
  component: Page,
});

function Page() {
  return (
    <>
      <InternalNav />
      <HtmlContent html={html} />
    </>
  );
}
