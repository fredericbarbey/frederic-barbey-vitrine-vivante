import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/collaboration-exceptionnelle-avec-mental-waves.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/collaboration-exceptionnelle-avec-mental-waves")({
  staticData: { sitemap: true },
  head: () => pageHead("Collaboration exceptionnelle avec Mental Waves - Frédéric Barbey", "Alex Michel, créateur de Mental Waves, n°1 francophone des neurosciences sensorielles, m'a proposé il y a quelques mois de réaliser à ses côtés une formation", "/collaboration-exceptionnelle-avec-mental-waves/"),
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
