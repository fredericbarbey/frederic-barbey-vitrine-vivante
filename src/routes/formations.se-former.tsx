import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/formations_se-former.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/formations/se-former")({
  staticData: { sitemap: false },
  head: () => pageHead("Se former - Frédéric Barbey", "", "/formations/se-former/", { noindex: true }),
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
