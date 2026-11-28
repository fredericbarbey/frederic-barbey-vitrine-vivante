import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/home.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
// emplacement du formulaire d'inscription Brevo, décision de Frédéric en attente
// BrevoPopup reste disponible mais n'est ni monté ni chargé : aucun cadre ni fenêtre pour le visiteur.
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
