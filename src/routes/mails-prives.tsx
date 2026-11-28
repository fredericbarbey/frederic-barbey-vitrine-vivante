import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/mails-prives.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/mails-prives")({
  staticData: { sitemap: false },
  head: () => pageHead("Mails privés de Frédéric Barbey — Lettres spirituelles", "Recevez gratuitement les mails privés de Frédéric Barbey : textes spirituels, histoires inspirantes, exercices simples et conseils pratiques.", "/mails-prives/", { noindex: true }),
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
