import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formations_actu.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formations/actu/")({
  staticData: { sitemap: true },
  head: () => pageHead("Actu - Frédéric Barbey", "", "/formations/actu/"),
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
