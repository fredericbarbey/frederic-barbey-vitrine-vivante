import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/sortie-du-livre-revelez-vos-pouvoirs-de-chaman.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/sortie-du-livre-revelez-vos-pouvoirs-de-chaman")({
  staticData: { sitemap: true },
  head: () => pageHead("Sortie du livre \"Révélez vos pouvoirs de Chaman\" - Frédéric Barbey", "Je suis heureux de vous annoncer la sortie de mon second ouvrage aux éditions De Vinci : \"Révélez vos pouvoirs de Chaman\".", "/sortie-du-livre-revelez-vos-pouvoirs-de-chaman/"),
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
