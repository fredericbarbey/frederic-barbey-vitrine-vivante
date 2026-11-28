import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/programme-inedit-guerison-geno-karmique.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { InternalNav } from "@/components/site/InternalNav";
import { pageHead } from "@/config/site";

export const Route = createFileRoute("/programme-inedit-guerison-geno-karmique")({
  staticData: { sitemap: true },
  head: () => pageHead("Programme inédit \"Guérison geno-karmique\" - Frédéric Barbey", "Quelques mois après le succès de la sortie de \"6ème sens : devenez extrasensoriel\", Mental Waves m'a invité à créer un merveilleux programme de libération", "/programme-inedit-guerison-geno-karmique/"),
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
