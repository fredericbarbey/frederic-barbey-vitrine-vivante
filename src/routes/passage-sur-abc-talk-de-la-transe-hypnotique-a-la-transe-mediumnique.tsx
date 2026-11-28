import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/passage-sur-abc-talk-de-la-transe-hypnotique-a-la-transe-mediumnique.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/passage-sur-abc-talk-de-la-transe-hypnotique-a-la-transe-mediumnique")({
  staticData: { sitemap: true },
  head: () => pageHead("Passage sur l'émission ABC Talk - Frédéric Barbey", "Bonjour à tous et à toutes !", "/passage-sur-abc-talk-de-la-transe-hypnotique-a-la-transe-mediumnique/"),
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
