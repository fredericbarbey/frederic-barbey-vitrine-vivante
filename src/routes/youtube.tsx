import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/youtube.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/youtube")({
  staticData: { sitemap: true },
  head: () => pageHead("Vidéos YouTube de Frédéric Barbey : hypnoses et méditations", "Des centaines de séances d'hypnose, de méditations et d'enseignements gratuits. 4 millions de vues par an sur la chaîne de Frédéric Barbey.", "/youtube/"),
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
