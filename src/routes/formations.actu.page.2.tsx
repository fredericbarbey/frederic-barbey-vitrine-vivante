import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formations_actu_page_2.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formations/actu/page/2")({
  staticData: { sitemap: false },
  head: () => pageHead("Actu - Frédéric Barbey", "", "/formations/actu/page/2/"),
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
