import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/stage-de-therapie-intensive-en-ardeche.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/stage-de-therapie-intensive-en-ardeche")({
  staticData: { sitemap: true },
  head: () => pageHead("Stage de thérapie intensive en Ardèche - Frédéric Barbey", "Il est difficile pour moi de mettre des mots sur ce stage, tant l'expérience fut intense. Un groupe incroyable, des liens et révélations que l'esprit ne peut", "/stage-de-therapie-intensive-en-ardeche/"),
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
