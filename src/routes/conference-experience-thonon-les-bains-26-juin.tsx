import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/conference-experience-thonon-les-bains-26-juin.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/conference-experience-thonon-les-bains-26-juin")({
  staticData: { sitemap: true },
  head: () => pageHead("Conférence Expérience à Thonon-les-Bains le vendredi 26 juin - Frédéric Barbey", "Vendredi 26 juin, de 18h à 22h, Frédéric et Séverine Barbey animeront à Thonon-les-Bains une conférence-expérience autour du voyage de régression dans les vies passées.", "/conference-experience-thonon-les-bains-26-juin/"),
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
