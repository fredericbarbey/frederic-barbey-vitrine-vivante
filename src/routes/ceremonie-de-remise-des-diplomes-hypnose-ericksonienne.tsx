import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/ceremonie-de-remise-des-diplomes-hypnose-ericksonienne.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/ceremonie-de-remise-des-diplomes-hypnose-ericksonienne")({
  staticData: { sitemap: true },
  head: () => pageHead("Cérémonie de remise des diplômes \"Hypnose ericksonienne\" - Frédéric Barbey", "C'est déjà la fin de l'année pour la promo 2020/2021 des élèves de notre formation \"Praticien en hypnose ericksonienne\".", "/ceremonie-de-remise-des-diplomes-hypnose-ericksonienne/"),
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
