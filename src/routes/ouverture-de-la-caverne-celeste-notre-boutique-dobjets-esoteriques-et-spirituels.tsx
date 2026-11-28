import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/ouverture-de-la-caverne-celeste-notre-boutique-dobjets-esoteriques-et-spirituels.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/ouverture-de-la-caverne-celeste-notre-boutique-dobjets-esoteriques-et-spirituels")({
  staticData: { sitemap: true },
  head: () => pageHead("Ouverture de \"La Caverne Céleste\" notre boutique d'objets ésotériques et spirituels - Frédéric Barbey", "Avec Séverine, mon épouse, nous achetons très souvent des encens, de la sauge, des bougies particulières, des pendules... pour notre pratique personnelle,", "/ouverture-de-la-caverne-celeste-notre-boutique-dobjets-esoteriques-et-spirituels/"),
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
