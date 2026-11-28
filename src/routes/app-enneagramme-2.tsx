import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/app-enneagramme-2.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/app-enneagramme-2")({
  staticData: { sitemap: true },
  head: () => pageHead("Test de personnalité - Frédéric Barbey", "", "/app-enneagramme-2/"),
  component: Page,
});

function Page() {
  return (
    <>
      <InternalNav />
      <HtmlContent html={html} forwardQueryToIframes />
    </>
  );
}
