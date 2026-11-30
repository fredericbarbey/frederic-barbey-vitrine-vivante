import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead, THURSDAY_LETTERS_URL } from "@/config/site";

export const Route = createFileRoute("/mails-prives")({
  staticData: { sitemap: false },
  head: () => pageHead("Les lettres du jeudi | Frédéric Barbey", "Les lettres du jeudi de Frédéric Barbey.", "/mails-prives/", { noindex: true }),
  beforeLoad: () => { throw redirect({ to: "/", href: THURSDAY_LETTERS_URL, reloadDocument: true, statusCode: 301 }); },
});
