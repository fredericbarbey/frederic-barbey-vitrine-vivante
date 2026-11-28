import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/moove-and-chill-tyrosse-12-septembre.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/moove-and-chill-tyrosse-12-septembre")({
  staticData: { sitemap: true },
  head: () => pageHead("Moove and Chill à Saint-Vincent-de-Tyrosse le samedi 12 septembre - Frédéric Barbey", "Samedi 12 septembre, Frédéric Barbey était présent à la journée Moove and Chill à Saint-Vincent-de-Tyrosse. Au programme : dédicaces de ses livres et oracles, et régressions dans les vies antérieures.", "/moove-and-chill-tyrosse-12-septembre/"),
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
