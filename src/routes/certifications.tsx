import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/certifications.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/certifications")({
  staticData: { sitemap: true },
  head: () => pageHead("Certifications de Frédéric Barbey : hypnose, EMDR, chamanisme", "Hypnose ericksonienne, EMDR, EFT, chamanisme, psychopathologie : les formations suivies par Frédéric Barbey et ses affiliations (NGH, SNH, EUROTAS, FF2S).", "/certifications/"),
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
