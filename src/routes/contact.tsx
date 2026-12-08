import { createFileRoute, redirect } from "@tanstack/react-router";

// Plus de formulaire de contact : l'ancienne adresse renvoie vers l'accueil.
export const Route = createFileRoute("/contact")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
