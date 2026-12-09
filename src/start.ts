import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { THURSDAY_LETTERS_URL } from "./config/site";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next, request }) => {
  if (new URL(request.url).pathname.startsWith("/lovable/")) return next();
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Adresses sans barre finale : redirection permanente (301) en une seule étape, comme WordPress.
const trailingSlashMiddleware = createMiddleware().server(async ({ next, request }) => {
  if (new URL(request.url).pathname.startsWith("/lovable/")) return next();
  if (request.method === "GET" || request.method === "HEAD") {
    const url = new URL(request.url);
    const p = url.pathname;
    // Anciennes adresses (boutique, doublons, outils pratiques retirés) : directement vers l'accueil, sans étape intermédiaire.
    if (/^\/(boutique|panier|commander|mon-compte|accueil|page-d-exemple|outils-pratiques|reouverture-academie-du-spirituel-26-mai)(\/.*)?$/.test(p)) {
      return new Response(null, { status: 301, headers: { Location: "/" } });
    }
    // Redirections vers d'autres sites, reprises de l'original (301).
    const external: Record<string, string> = {
      "/mails-prives/": THURSDAY_LETTERS_URL,
      "/formations-en-ligne/": "https://formations-fredericbarbey.com/",
      "/guides-spirituels/": "https://formation-elearning.com/communiquer-avec-les-guides-77/",
      "/therapeute-a-succes-la-methode/": "https://formation-elearning.com/therapeute-a-succes/",
      "/therapeute-a-succes-la-methode-fb/": "https://formation-elearning.com/therapeute-a-succes-pub/",
    };
    const target = external[p.endsWith("/") ? p : p + "/"];
    if (target) return new Response(null, { status: 301, headers: { Location: target } });
    const last = p.slice(p.lastIndexOf("/") + 1);
    if (p !== "/" && !p.endsWith("/") && !last.includes(".") && !p.startsWith("/_") && !p.startsWith("/api/")) {
      return new Response(null, { status: 301, headers: { Location: p + "/" + url.search } });
    }
  }
  return next();
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
// Enabling Lovable Cloud adds functionMiddleware: [attachSupabaseAuth], the bearer token that
// requireSupabaseAuth server functions need. Add it by hand only if Lovable Cloud or a
// user-managed Supabase project is connected, no middleware here sets Authorization, and the
// project did not intentionally replace it.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [errorMiddleware, csrfMiddleware, trailingSlashMiddleware],
}));
