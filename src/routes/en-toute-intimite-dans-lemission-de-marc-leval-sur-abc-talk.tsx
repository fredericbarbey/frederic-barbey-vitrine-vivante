import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/en-toute-intimite-dans-lemission-de-marc-leval-sur-abc-talk.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/en-toute-intimite-dans-lemission-de-marc-leval-sur-abc-talk")({
  staticData: { sitemap: true },
  head: () => pageHead("En toute intimité, dans l'émission de Marc Leval sur ABC Talk - Frédéric Barbey", "Il y a quelques semaines, je me suis rendu à Paris dans les studios d'ABC Talk, la 1ère chaîne Française dédiée au développement personnel.", "/en-toute-intimite-dans-lemission-de-marc-leval-sur-abc-talk/"),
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
