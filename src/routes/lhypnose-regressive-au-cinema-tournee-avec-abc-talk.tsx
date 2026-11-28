import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/lhypnose-regressive-au-cinema-tournee-avec-abc-talk.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/lhypnose-regressive-au-cinema-tournee-avec-abc-talk")({
  staticData: { sitemap: true },
  head: () => pageHead("L'hypnose régressive au cinéma : Tournée avec ABC Talk - Frédéric Barbey", "En novembre, rendez-vous au cinéma, mais pas pour votre film habituel...", "/lhypnose-regressive-au-cinema-tournee-avec-abc-talk/"),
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
