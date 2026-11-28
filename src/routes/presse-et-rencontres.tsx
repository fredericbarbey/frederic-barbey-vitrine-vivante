import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/presse-et-rencontres.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/presse-et-rencontres")({
  staticData: { sitemap: true },
  head: () => pageHead("Presse et collaborations | Frédéric Barbey", "Émissions, interviews, magazines et collaborations : retrouvez Frédéric Barbey dans les médias.", "/presse-et-rencontres/"),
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
