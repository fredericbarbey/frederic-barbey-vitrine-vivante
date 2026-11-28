import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/sortie-de-devenez-medium.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/sortie-de-devenez-medium")({
  staticData: { sitemap: true },
  head: () => pageHead("Sortie de \"Devenez médium\" - Frédéric Barbey", "Un grand moment : la parution de mon premier ouvrage aux éditions De Vinci. Beaucoup d'émotion en sortant les livres de leur carton et en y voyant mon nom", "/sortie-de-devenez-medium/"),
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
