import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/politique-de-confidentialite.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/politique-de-confidentialite")({
  staticData: { sitemap: true },
  head: () => pageHead("Politique de confidentialité - Frédéric Barbey", "Dernière mise à jour : 20 juillet 2023", "/politique-de-confidentialite/"),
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
