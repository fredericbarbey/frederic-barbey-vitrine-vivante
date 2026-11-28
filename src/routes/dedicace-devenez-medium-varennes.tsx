import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/dedicace-devenez-medium-varennes.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/dedicace-devenez-medium-varennes")({
  staticData: { sitemap: true },
  head: () => pageHead("Dédicace de \"Devenez Médium\" à Varennes - Frédéric Barbey", "Merci aux équipes du très bel espace culturel Leclerc de Varennes-sur-Seine pour l'organisation de cette séance dédicace de mon dernier livre \"Devenez Médium\".", "/dedicace-devenez-medium-varennes/"),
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
