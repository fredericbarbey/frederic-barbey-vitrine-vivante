import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/coaching.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/coaching")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Séance de Résonance Coactive avec Frédéric Barbey",
      "Une séance de 90 minutes en visio pour libérer les mémoires qui entretiennent un problème, sur les 9 plans de l'être. 190 € la séance.",
      "/coaching/",
    ),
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
