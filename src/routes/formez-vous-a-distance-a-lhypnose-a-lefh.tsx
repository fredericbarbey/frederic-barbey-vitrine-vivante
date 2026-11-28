import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formez-vous-a-distance-a-lhypnose-a-lefh.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formez-vous-a-distance-a-lhypnose-a-lefh")({
  staticData: { sitemap: true },
  head: () => pageHead("Formez-vous à distance à l'hypnose à l'EFH - Frédéric Barbey", "Après 7 mois de travail intense avec toute mon équipe, nous sommes très heureux de vous présenter le 1er cursus 100% distanciel de l'École Francilienne", "/formez-vous-a-distance-a-lhypnose-a-lefh/"),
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
