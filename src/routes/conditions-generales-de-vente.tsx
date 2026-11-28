import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/conditions-generales-de-vente.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/conditions-generales-de-vente")({
  staticData: { sitemap: true },
  head: () => pageHead("Conditions Générales de Vente - Frédéric Barbey", "Vente en ligne - Services à distance", "/conditions-generales-de-vente/"),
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
