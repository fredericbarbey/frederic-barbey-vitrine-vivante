import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formations_blog.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formations/blog")({
  staticData: { sitemap: false },
  head: () => pageHead("Blog - Frédéric Barbey", "", "/formations/blog/", { noindex: true }),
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
