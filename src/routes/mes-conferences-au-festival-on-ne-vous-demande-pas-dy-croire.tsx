import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/mes-conferences-au-festival-on-ne-vous-demande-pas-dy-croire.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/mes-conferences-au-festival-on-ne-vous-demande-pas-dy-croire")({
  staticData: { sitemap: true },
  head: () => pageHead("Mes conférences au festival \"On ne vous demande pas d'y croire\" - Frédéric Barbey", "J'aurai le plaisir d'être présent lors du beau festival \"On ne vous demande pas d'y croire\" organisé par Philippe Ferrer et Sandrine au domaine Scarabée.", "/mes-conferences-au-festival-on-ne-vous-demande-pas-dy-croire/"),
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
