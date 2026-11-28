import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/histoire.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/histoire")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "À propos de Frédéric Barbey : parcours et certifications",
      "Découvrez le parcours de Frédéric Barbey : hypnose, psychocorporel, chamanisme, énergétique, écriture, transmission et certifications professionnelles.",
      "/histoire/",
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
