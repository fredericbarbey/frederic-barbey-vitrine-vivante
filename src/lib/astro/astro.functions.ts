import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { consultationInputSchema, type AstroReport, type ConsultationInput } from "./consultations";
import type { AstroCharts, Place } from "./chart";

const TOKEN = z.string().regex(/^[a-f0-9]{48}$/);
const originSchema = z.string().url().max(200);

function safeOrigin(origin: string): string {
  const u = new URL(origin);
  const allowed =
    u.hostname === "localhost" ||
    u.hostname.endsWith(".workers.dev") ||
    u.hostname === "fredericbarbey.com" ||
    u.hostname === "www.fredericbarbey.com";
  if (!allowed) throw new Error("Origine refusée.");
  return u.origin;
}

/** Recherche de lieux de naissance (nom, région, pays, coordonnées, fuseau). */
export const searchBirthPlaces = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ query: z.string().trim().min(2).max(80) }).parse(d))
  .handler(async ({ data }): Promise<{ places: (Place & { id: string })[] }> => {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(data.query)}&count=8&language=fr&format=json`;
      const res = await fetch(url);
      if (!res.ok) return { places: [] };
      const json = (await res.json()) as {
        results?: Array<{ id: number; name: string; latitude: number; longitude: number; timezone?: string; country?: string; admin1?: string }>;
      };
      return {
        places: (json.results ?? [])
          .filter((r) => r.timezone)
          .map((r) => ({
            id: String(r.id),
            name: r.name,
            region: r.admin1 ?? null,
            country: r.country ?? null,
            latitude: r.latitude,
            longitude: r.longitude,
            timezone: r.timezone!,
          })),
      };
    } catch {
      return { places: [] };
    }
  });

const orderSchema = z.object({
  origin: originSchema,
  input: consultationInputSchema,
  renonciation: z.literal(true),
});

/** Commande d'une consultation : prix de la grille, paiement Stripe. */
export const startVisitorConsultation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    orderSchema
      .extend({
        email: z.string().trim().email("Adresse e-mail invalide.").max(255),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { createConsultationCheckout } = await import("./astro.server");
    const { isValidTimeZone } = await import("./time");
    assertZones(data.input, isValidTimeZone);
    return createConsultationCheckout({
      origin: safeOrigin(data.origin),
      input: data.input,
      buyer: "visiteur",
      email: data.email,
      userId: null,
    });
  });

function assertZones(input: ConsultationInput, valid: (tz: string) => boolean) {
  for (const p of [input.person.place, input.partner?.place ?? null, input.residence]) {
    if (p && !valid(p.timezone)) throw new Error("Lieu invalide : choisis-le dans la liste proposée.");
  }
}

export type ConsultationView = {
  status: "pending_payment" | "paid" | "generating" | "ready" | "failed" | "expired";
  type: ConsultationInput["type"];
  input: ConsultationInput;
  createdAt: string;
  readyAt: string | null;
  report: AstroReport | null;
  charts: AstroCharts | null;
};

/** Lecture d'une consultation par son lien personnel. */
export const getConsultation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token: TOKEN }).parse(d))
  .handler(async ({ data }): Promise<ConsultationView | null> => {
    const { roulotteDb } = await import("./db.server");
    const { data: row } = await roulotteDb()
      .from("astro_consultations")
      .select("id, status, consultation_type, input, created_at, ready_at, report, chart, stripe_session_id, expires_at, buyer_kind")
      .eq("token", data.token)
      .maybeSingle();
    if (!row) return null;
    let status = row.status as ConsultationView["status"];
    if (status === "pending_payment" && row.stripe_session_id) {
      const { verifyPendingPayment } = await import("./astro.server");
      try {
        if (await verifyPendingPayment(row.stripe_session_id)) status = "paid";
      } catch {
        /* session encore ouverte */
      }
    }
    if (row.buyer_kind === "visiteur" && Date.parse(row.expires_at) < Date.now()) {
      return { status: "expired", type: row.consultation_type as ConsultationInput["type"], input: row.input as never, createdAt: row.created_at, readyAt: null, report: null, charts: null };
    }
    const ready = status === "ready";
    const input = row.input as unknown as ConsultationInput & { renonciationRetractation?: string; alerteEnvoyee?: string; emailLivraison?: string };
    const { renonciationRetractation: _r, alerteEnvoyee: _a, emailLivraison: _e, ...publicInput } = input;
    return {
      status,
      type: row.consultation_type as ConsultationInput["type"],
      input: publicInput,
      createdAt: row.created_at,
      readyAt: row.ready_at,
      report: ready ? (row.report as unknown as AstroReport) : null,
      charts: ready ? (row.chart as never) : null,
    };
  });

/** Lance la rédaction d'une consultation payée (appel long, jusqu'à deux minutes). */
export const runConsultation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ token: TOKEN }).parse(d))
  .handler(async ({ data }): Promise<{ status: string }> => {
    const { roulotteDb } = await import("./db.server");
    const { data: row } = await roulotteDb()
      .from("astro_consultations")
      .select("id, status")
      .eq("token", data.token)
      .maybeSingle();
    if (!row) return { status: "missing" };
    if (row.status === "ready" || row.status === "pending_payment") return { status: row.status };
    const { processConsultation } = await import("./astro.server");
    return { status: await processConsultation(row.id) };
  });

/** Commande membre : n'existe plus hors de l'Académie (gardée pour l'interface). */
export const startMemberConsultation = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => d)
  .handler(async (): Promise<{ url: string; token: string }> => {
    throw new Error("Commande réservée aux membres : indisponible.");
  });
