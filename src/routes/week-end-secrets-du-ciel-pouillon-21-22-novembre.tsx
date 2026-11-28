import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/week-end-secrets-du-ciel-pouillon-21-22-novembre.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/week-end-secrets-du-ciel-pouillon-21-22-novembre")({
  staticData: { sitemap: true },
  head: () => pageHead("Week-end Secrets du Ciel à Pouillon les 21 et 22 novembre - Frédéric Barbey", "Les 21 et 22 novembre 2026, Frédéric Barbey sera au Week-end Secrets du Ciel au cinéma de Pouillon, aux côtés de Céline Franoux et Émilie Perez. Dédicaces et régressions dans les vies antérieures.", "/week-end-secrets-du-ciel-pouillon-21-22-novembre/"),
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
