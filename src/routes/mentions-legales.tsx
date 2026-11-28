import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/mentions-legales.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/mentions-legales")({
  staticData: { sitemap: true },
  head: () => pageHead("Mentions Légales - Frédéric Barbey", "La société VOYAGE EN SOI possède le nom commercial « Frédéric BARBEY ».", "/mentions-legales/"),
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
