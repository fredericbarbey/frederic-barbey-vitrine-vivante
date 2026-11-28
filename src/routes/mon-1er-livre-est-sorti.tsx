import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/mon-1er-livre-est-sorti.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/mon-1er-livre-est-sorti")({
  staticData: { sitemap: true },
  head: () => pageHead("Mon 1er livre est sorti ! - Frédéric Barbey", "Quelle joie de vous présenter mon premier ouvrage \"Pulsion de vie - Programme et techniques pour retrouver votre élan vital\" ! J'y partage avec les lecteurs", "/mon-1er-livre-est-sorti/"),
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
