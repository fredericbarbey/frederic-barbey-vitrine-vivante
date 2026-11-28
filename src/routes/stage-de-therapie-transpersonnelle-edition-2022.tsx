import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/stage-de-therapie-transpersonnelle-edition-2022.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/stage-de-therapie-transpersonnelle-edition-2022")({
  staticData: { sitemap: true },
  head: () => pageHead("Stage de thérapie transpersonnelle - Frédéric Barbey", "L'édition 2022 du stage de thérapie transpersonnelle animé par Frédéric et Carine se termine tout juste. Cette année à nouveau, une dizaine de stagiaires ont", "/stage-de-therapie-transpersonnelle-edition-2022/"),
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
