import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/stages.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/stages")({
  staticData: { sitemap: true },
  head: () => pageHead("Stages d'hypnose et de chamanisme | Frédéric Barbey", "Découvrez les stages de Frédéric Barbey : hypnose avec Resonantia, pratiques chamaniques, exploration transpersonnelle et intégration en groupe.", "/stages/"),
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
