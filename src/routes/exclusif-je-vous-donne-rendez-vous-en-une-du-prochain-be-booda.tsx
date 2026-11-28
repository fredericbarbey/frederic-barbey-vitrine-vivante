import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/exclusif-je-vous-donne-rendez-vous-en-une-du-prochain-be-booda.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/exclusif-je-vous-donne-rendez-vous-en-une-du-prochain-be-booda")({
  staticData: { sitemap: true },
  head: () => pageHead("EXCLUSIF : Je vous donne rendez-vous en Une du prochain BE BOODA ! - Frédéric Barbey", "Préparez-vous ! Le numéro de novembre 2025 du magazine BE BOODA est sur le point de sortir ! C'est avec une immense joie et une grande fierté que je vous l'annonce :", "/exclusif-je-vous-donne-rendez-vous-en-une-du-prochain-be-booda/"),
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
