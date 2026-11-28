import { createFileRoute, redirect } from "@tanstack/react-router";

// Boutique abandonnée : l'ancienne adresse et ses sous-adresses renvoient vers l'accueil.
export const Route = createFileRoute("/mon-compte/$")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
