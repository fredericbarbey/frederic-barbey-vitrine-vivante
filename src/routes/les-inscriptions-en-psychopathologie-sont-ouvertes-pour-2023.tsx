import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/les-inscriptions-en-psychopathologie-sont-ouvertes-pour-2023.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/les-inscriptions-en-psychopathologie-sont-ouvertes-pour-2023")({
  staticData: { sitemap: true },
  head: () => pageHead("Les inscriptions en \"Psychopathologie\" sont ouvertes pour 2022 ! - Frédéric Barbey", "Chers thérapeutes, coachs et professionnels de la relation d'aide, cette année à nouveau je suis heureux de vous proposer un cycle de formation indispensable", "/les-inscriptions-en-psychopathologie-sont-ouvertes-pour-2023/"),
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
