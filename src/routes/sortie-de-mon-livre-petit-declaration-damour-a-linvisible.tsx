import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/sortie-de-mon-livre-petit-declaration-damour-a-linvisible.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/sortie-de-mon-livre-petit-declaration-damour-a-linvisible")({
  staticData: { sitemap: true },
  head: () => pageHead("Sortie de mon livre \"Petit déclaration d'amour à l'invisible\" - Frédéric Barbey", "Comme vous pouvez le voir, je suis très ému de vous présenter mon dernier ouvrage, plus personnel que les précédents :", "/sortie-de-mon-livre-petit-declaration-damour-a-linvisible/"),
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
