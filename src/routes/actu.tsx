import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/actu.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/actu")({
  staticData: { sitemap: true },
  head: () => pageHead("Actualités de Frédéric Barbey : livres, conférences, stages", "Suivez les actualités de Frédéric Barbey : sorties de livres, conférences, ateliers, stages, rencontres et événements autour de l’hypnose.", "/actu/"),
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
