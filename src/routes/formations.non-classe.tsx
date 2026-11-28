import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formations_non-classe.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formations/non-classe")({
  staticData: { sitemap: true },
  head: () => pageHead("Non classé - Frédéric Barbey", "", "/formations/non-classe/"),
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
