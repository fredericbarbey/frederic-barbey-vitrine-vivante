import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/reouverture-academie-du-spirituel-26-mai.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/reouverture-academie-du-spirituel-26-mai")({
  staticData: { sitemap: true },
  head: () => pageHead("Réouverture de l’Académie du Spirituel le 26 mai - Frédéric Barbey", "Le 26 mai, l’Académie du Spirituel rouvre ses portes avec Les Mardis Enchantés, des rendez-vous en direct chaque mardi soir, et l’accès au Cercle pour approfondir la pratique.", "/reouverture-academie-du-spirituel-26-mai/"),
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
