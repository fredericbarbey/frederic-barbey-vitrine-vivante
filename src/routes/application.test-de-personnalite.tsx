import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/application_test-de-personnalite.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/application/test-de-personnalite")({
  staticData: { sitemap: false },
  head: () => pageHead("Test de personnalité - Frédéric Barbey", "", "/application/test-de-personnalite/"),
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
