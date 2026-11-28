import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/sortie-de-la-formation-feminin-sacre-et-sexualite-sacree.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/sortie-de-la-formation-feminin-sacre-et-sexualite-sacree")({
  staticData: { sitemap: true },
  head: () => pageHead("Sortie de la formation \"Féminin sacré et sexualité sacrée\" - Frédéric Barbey", "Quelle joie de travailler avec Séverine, mon épouse, et de vous présenter ensemble notre dernière formation : \"Féminin sacré et sexualité sacrée\". Un", "/sortie-de-la-formation-feminin-sacre-et-sexualite-sacree/"),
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
