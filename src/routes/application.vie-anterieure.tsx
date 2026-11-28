import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/application_vie-anterieure.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/application/vie-anterieure")({
  staticData: { sitemap: false },
  head: () => pageHead("Vie antérieure - Frédéric Barbey", "", "/application/vie-anterieure/"),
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
