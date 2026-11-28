import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/dedicace-cultura-bayonne-30-mai.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/dedicace-cultura-bayonne-30-mai")({
  staticData: { sitemap: true },
  head: () => pageHead("Dédicace à Cultura Bayonne le samedi 30 mai - Frédéric Barbey", "Samedi 30 mai, de 10h à 17h, Frédéric Barbey sera en dédicace à Cultura Bayonne avec la plupart de ses livres, en compagnie de Séverine Barbey, Céline Franoux et Émilie Perez.", "/dedicace-cultura-bayonne-30-mai/"),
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
