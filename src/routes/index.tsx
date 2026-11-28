import { createFileRoute } from "@tanstack/react-router";
import html from "@/content/home.html?raw";
import { HtmlContent } from "@/components/site/HtmlContent";
import { BrevoPopup } from "@/components/site/BrevoPopup";
import { SITE_TITLE, pageHead } from "@/config/site";

export const Route = createFileRoute("/")({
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
      <BrevoPopup />
    </>
  );
}
