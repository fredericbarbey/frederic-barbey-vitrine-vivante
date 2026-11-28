import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/trophee-des-createurs-youtube.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/trophee-des-createurs-youtube")({
  staticData: { sitemap: true },
  head: () => pageHead("Trophée des créateurs YouTube - Frédéric Barbey", "J'ai eu l'honneur de recevoir un lourd paquet par la poste il y a quelques jours... Avec un nom d'expéditeur qu'on ne voit pas souvent : YouTube !", "/trophee-des-createurs-youtube/"),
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
