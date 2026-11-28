import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/atelier-experience-thonon-les-bains-27-juin.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/atelier-experience-thonon-les-bains-27-juin")({
  staticData: { sitemap: true },
  head: () => pageHead("Atelier Expérience à Thonon-les-Bains le samedi 27 juin - Frédéric Barbey", "Samedi 27 juin, de 9h30 à 17h, Frédéric et Séverine Barbey animeront à Thonon-les-Bains une journée spéciale pour développer ses capacités extrasensorielles.", "/atelier-experience-thonon-les-bains-27-juin/"),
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
