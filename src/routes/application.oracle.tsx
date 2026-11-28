import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/application_oracle.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/application/oracle")({
  staticData: { sitemap: false },
  head: () => pageHead("Oracle - Frédéric Barbey", "", "/application/oracle/"),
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
