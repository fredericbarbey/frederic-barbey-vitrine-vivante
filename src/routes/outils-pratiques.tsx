import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/outils-pratiques.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/outils-pratiques")({
  staticData: { sitemap: true },
  head: () => pageHead("Tests, oracle et pratiques gratuites | Frédéric Barbey", "Explorez les outils pratiques de Frédéric Barbey : test de personnalité, tirage d’oracle et ressources d’introspection pour mieux se connaître.", "/outils-pratiques/"),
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
