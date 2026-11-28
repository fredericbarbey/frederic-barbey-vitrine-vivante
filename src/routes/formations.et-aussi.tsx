import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formations_et-aussi.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formations/et-aussi")({
  staticData: { sitemap: false },
  head: () => pageHead("Et aussi - Frédéric Barbey", "", "/formations/et-aussi/", { noindex: true }),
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
