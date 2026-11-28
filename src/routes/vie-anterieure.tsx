import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/vie-anterieure.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/vie-anterieure")({
  staticData: { sitemap: true },
  head: () => pageHead("Vie antérieure - Frédéric Barbey", "", "/vie-anterieure/"),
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
