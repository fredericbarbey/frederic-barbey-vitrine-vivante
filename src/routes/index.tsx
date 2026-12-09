import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/home.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { ROULOTTE_URL, SITE_TITLE, pageHead } from "@/config/site";

// Le contenu brut de l'accueil porte le jeton {{ROULOTTE_URL}} : la destination
// vient de la constante unique du fichier de réglages.
const homeHtml = html.replaceAll("{{ROULOTTE_URL}}", ROULOTTE_URL);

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
      <HtmlContent html={homeHtml} />
    </>
  );
}
