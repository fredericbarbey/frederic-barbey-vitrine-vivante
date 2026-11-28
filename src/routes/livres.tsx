import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/livres.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/livres")({
  staticData: { sitemap: true },
  head: () => pageHead("Livres de Frédéric Barbey : hypnose, médiumnité, chamanisme", "Retrouvez les livres, scripts d’hypnose, autoéditions et oracles de Frédéric Barbey, classés par collections, éditeurs et ressources pratiques.", "/livres/"),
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
