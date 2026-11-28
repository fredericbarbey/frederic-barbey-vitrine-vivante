import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/contact.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => pageHead("Contacter Frédéric Barbey", "Une question sur une séance, un livre, un stage ou une formation ? Écrivez à Frédéric Barbey grâce au formulaire de contact.", "/contact/"),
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
