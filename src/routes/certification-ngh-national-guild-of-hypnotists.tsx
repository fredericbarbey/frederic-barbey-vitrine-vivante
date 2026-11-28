import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/certification-ngh-national-guild-of-hypnotists.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/certification-ngh-national-guild-of-hypnotists")({
  staticData: { sitemap: true },
  head: () => pageHead("Certification NGH - National Guild of Hypnotists - Frédéric Barbey", "Sympa, l'ouverture de la boîte aux lettres ce matin ! Après examen de mes certifications et de mon parcours, la NGH (National Guild of Hypnotists) m'a envoyé", "/certification-ngh-national-guild-of-hypnotists/"),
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
