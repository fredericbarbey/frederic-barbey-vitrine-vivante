import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/astro-pdf/$token")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const token = params.token.trim();
        if (!/^[a-f0-9]{48}$/.test(token)) return new Response("Introuvable", { status: 404 });
        const { roulotteDb } = await import("@/lib/astro/db.server");
        const { data: row } = await roulotteDb()
          .from("astro_consultations")
          .select("status, input, chart, report, ready_at, buyer_kind, expires_at, consultation_type")
          .eq("token", token)
          .maybeSingle();
        if (!row || row.status !== "ready" || !row.chart || !row.report) return new Response("Introuvable", { status: 404 });
        if (row.buyer_kind === "visiteur" && Date.parse(row.expires_at) < Date.now()) {
          return new Response("Ce lien a expiré.", { status: 410 });
        }
        const { buildConsultationPdf } = await import("@/lib/astro/pdf.server");
        const { tarotImage } = await import("@/lib/almanach-images");
        const { CONSULTATION_IMAGES } = await import("@/components/astro/roulotte-images");
        const origin = new URL(request.url).origin;
        const load = async (url: string | null | undefined) => {
          if (!url) return null;
          const res = await fetch(new URL(url, origin)).catch(() => null);
          return res?.ok ? new Uint8Array(await res.arrayBuffer()) : null;
        };
        const cardImage = (slug: string) => load(tarotImage(slug));
        // Pack « Mon ciel » : un PDF par lecture, choisi par ?volet= (thème natal par défaut).
        const { PACK_VOLETS, voletCharts, voletInput } = await import("@/lib/astro/consultations");
        const packed = (row.report as { volets?: { type: (typeof PACK_VOLETS)[number]; report: unknown }[] }).volets;
        const asked = new URL(request.url).searchParams.get("volet");
        const part = packed ? (packed.find((v) => v.type === asked) ?? packed[0]) : null;
        if (packed && !part) return new Response("Introuvable", { status: 404 });
        const kind = part ? part.type : row.consultation_type;
        const coverImage = await load(CONSULTATION_IMAGES[kind as keyof typeof CONSULTATION_IMAGES]);
        const pdf = await buildConsultationPdf(
          (part ? voletInput(row.input as never, part.type) : row.input) as never,
          (part ? voletCharts(row.chart as never, part.type) : row.chart) as never,
          (part ? part.report : row.report) as never,
          row.ready_at,
          row.buyer_kind === "membre" ? "membre" : "visiteur",
          { cardImage, coverImage },
        );
        return new Response(pdf as BodyInit, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="la-roulotte-${kind}.pdf"`,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
