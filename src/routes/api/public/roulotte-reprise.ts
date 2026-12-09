import { createFileRoute } from "@tanstack/react-router";

/**
 * File de reprise de La Roulotte : paiements non confirmés, consultations payées à rédiger,
 * alerte au propriétaire après une heure. Appelée toutes les 5 minutes par une tâche planifiée,
 * avec ?cle=<ROULOTTE_CRON_SECRET>.
 */
export const Route = createFileRoute("/api/public/roulotte-reprise")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const attendue = process.env["ROULOTTE_CRON_SECRET"];
        const cle = new URL(request.url).searchParams.get("cle");
        if (!attendue || cle !== attendue) return new Response("Non autorisé", { status: 401 });
        const { processPendingConsultations } = await import("@/lib/astro/astro.server");
        return Response.json(await processPendingConsultations(2));
      },
    },
  },
});
