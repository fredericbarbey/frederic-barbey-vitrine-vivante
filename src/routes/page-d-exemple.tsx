import { createFileRoute, redirect } from "@tanstack/react-router";

// Ancienne adresse WordPress : renvoie vers l'accueil.
export const Route = createFileRoute("/page-d-exemple")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
