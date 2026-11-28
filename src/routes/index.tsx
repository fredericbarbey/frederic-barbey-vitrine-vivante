import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/home.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
// Fenêtre Brevo (src/components/site/BrevoPopup.tsx) désactivée : le formulaire n'existe plus chez Brevo.
// Pour la remettre : nouvelle adresse dans BREVO_FORM_URL (config/site.ts), puis réimporter et ajouter <BrevoPopup /> ici.
import { SITE_TITLE, pageHead } from "@/config/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      SITE_TITLE,
      "Hypnose, chamanisme et Résonance Coactive. Frédéric Barbey accompagne ceux qui cherchent un sens et forme les thérapeutes. Livres, stages et séances.",
      "/",
    ),
  component: Index,
});

function Index() {
  return (
    <>
      <HtmlContent html={html} />
    </>
  );
}
