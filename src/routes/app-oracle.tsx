import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/app-oracle.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/app-oracle")({
  staticData: { sitemap: true },
  head: () => pageHead("App Oracle - Frédéric Barbey", "", "/app-oracle/"),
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
