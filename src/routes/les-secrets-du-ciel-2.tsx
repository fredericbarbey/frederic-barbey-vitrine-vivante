import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/les-secrets-du-ciel-2.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/les-secrets-du-ciel-2")({
  staticData: { sitemap: true },
  head: () => pageHead("Les secrets du Ciel 2 - Frédéric Barbey", "Week-end Secrets du Ciel – 2ème édition ✨", "/les-secrets-du-ciel-2/"),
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
