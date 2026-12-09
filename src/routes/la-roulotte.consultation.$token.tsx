import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConsultationReport } from "@/components/astro/ConsultationReport";
import { getConsultation, runConsultation, type ConsultationView } from "@/lib/astro/astro.functions";
import { CONSULTATIONS, PACK_VOLETS, voletCharts, voletInput, type PackVoletType } from "@/lib/astro/consultations";
import { roulotteAttente } from "@/components/astro/roulotte-images";
import "@/components/astro/roulotte.css";

export const Route = createFileRoute("/la-roulotte/consultation/$token")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Ma consultation, La Roulotte" },
      { name: "description", content: "Ton compte-rendu personnel de la Roulotte : astrologie, tarot ou numérologie." },
      { property: "og:title", content: "Ma consultation, La Roulotte" },
      { property: "og:description", content: "Compte-rendu personnel de La Roulotte." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { paiement?: string } =>
    typeof search["paiement"] === "string" ? { paiement: search["paiement"] } : {},
  component: ConsultationPage,
});

function Waiting({ big = false }: { big?: boolean }) {
  return (
    <div className="hero-light relative mx-auto mt-8 max-w-3xl overflow-hidden rounded-lg text-center shadow-[var(--shadow-elegant)]" role="status" aria-live="polite">
      <img src={roulotteAttente} alt="" aria-hidden="true" width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-photo-scrim/70" aria-hidden="true" />
      <div className="relative flex flex-col items-center px-6 py-16 text-photo-foreground">
        <div className="flex items-end gap-3" aria-hidden="true" style={{ perspective: "600px" }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="roulotte-flip h-24 w-16 rounded-md border border-primary/70 bg-background/80 shadow-[var(--shadow-elegant)]"
              style={{ animationDelay: `${i * 0.6}s` }}
            >
              <div className="m-1.5 h-[calc(100%-0.75rem)] rounded-sm border border-primary/40" />
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-col items-center" aria-hidden="true">
          <span className="roulotte-flame h-4 w-2 rounded-full bg-primary" />
          <span className="h-8 w-3 rounded-sm bg-foreground/80" />
        </div>
        <p className="mt-8 font-[family-name:var(--font-serif)] text-3xl">Analyse en cours…</p>
        <p className="mt-3 text-lg text-photo-foreground/90">Le ciel est calculé, les cartes sont retournées, les nombres sont posés. Ton compte-rendu est rédigé. {big ? "Le grand jeu est un long compte-rendu : sa rédaction peut prendre une dizaine de minutes." : "Le résultat peut prendre jusqu'à 2 minutes."}</p>
        <p className="mt-2 text-[0.95rem] text-photo-foreground/80">Tu peux rester sur cette page : elle s'affichera toute seule.</p>
      </div>
    </div>
  );
}

function ConsultationPage() {
  const { token } = Route.useParams();
  const { paiement } = Route.useSearch();
  const fetchOne = useServerFn(getConsultation);
  const run = useServerFn(runConsultation);
  const [view, setView] = useState<ConsultationView | null | undefined>(undefined);
  const [slow, setSlow] = useState(false);
  const [volet, setVolet] = useState<PackVoletType>("natal");
  const started = useRef(false);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const v = await fetchOne({ data: { token } });
        if (!alive) return;
        setView(v);
        if (!v || v.status === "ready" || v.status === "expired") return;
        if ((v.status === "paid" || v.status === "generating") && !started.current) {
          started.current = true;
          run({ data: { token } })
            .catch(() => undefined)
            .finally(() => {
              started.current = false;
            });
        }
        if (Date.now() - startedAt.current > 100000) setSlow(true);
      } catch {
        /* nouvelle tentative au prochain passage */
      }
      timer = setTimeout(tick, 4000);
    };
    void tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [token, fetchOne, run]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("?")[0]!);
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible, garde l'adresse de cette page.");
    }
  };

  return (
    <div className="roulotte roulotte-glow min-h-screen">
      <div className="print:hidden">
      </div>
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-6">
        {!(view && view.status === "ready" && view.report && view.charts) && (
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">La Roulotte</p>
        )}
        {view === undefined &&
          (paiement === "ok" ? (
            <Waiting />
          ) : (
            <div className="py-24 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
            </div>
          ))}
        {view === null && (
          <div className="py-16">
            <h1 className="font-[family-name:var(--font-serif)] text-4xl">Consultation introuvable</h1>
            <p className="mt-4 text-lg">Vérifie l'adresse de la page.</p>
          </div>
        )}
        {view && view.status === "expired" && (
          <div className="py-16">
            <h1 className="font-[family-name:var(--font-serif)] text-4xl">Ce lien a expiré</h1>
            <p className="mt-4 text-lg">Les liens de consultation restent ouverts douze mois.</p>
          </div>
        )}
        {view && view.status === "ready" && view.report && view.charts && !view.report.volets && (
          <ConsultationReport token={token} type={view.type} readyAt={view.readyAt} input={view.input} charts={view.charts} report={view.report} onCopyLink={copyLink} />
        )}
        {view && view.status === "ready" && view.report?.volets && view.charts && (
          <>
            <div className="mb-8 print:hidden">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">Mon ciel · Tes deux lectures</p>
              <div className="mt-3 flex flex-wrap gap-3" role="tablist" aria-label="Tes deux lectures">
                {PACK_VOLETS.map((v) => (
                  <Button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={volet === v}
                    variant="outline"
                    className={`h-auto min-h-11 px-5 py-3 text-base ${volet === v ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground" : "border-foreground/30 bg-transparent text-foreground hover:bg-accent hover:text-primary"}`}
                    onClick={() => {
                      setVolet(v);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    {CONSULTATIONS[v].title}
                  </Button>
                ))}
              </div>
            </div>
            {view.report.volets
              .filter((v) => v.type === volet)
              .map((v) => (
                <ConsultationReport
                  key={v.type}
                  token={token}
                  volet={v.type}
                  type={v.type}
                  readyAt={view.readyAt}
                  input={voletInput(view.input, v.type)}
                  charts={voletCharts(view.charts!, v.type)}
                  report={v.report}
                  onCopyLink={copyLink}
                />
              ))}
          </>
        )}
        {view && view.status !== "expired" && !(view.status === "ready" && view.report && view.charts) && (
          <>
            <h1 className="mt-3 font-[family-name:var(--font-serif)] text-4xl leading-tight sm:text-5xl">
              {view.report?.titre ?? CONSULTATIONS[view.type].title}
            </h1>
            <p className="mt-2 text-xl italic text-primary">{view.report?.sousTitre ?? view.input.person.firstName}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
              <Button type="button" variant="outline" className="border-foreground/30 bg-transparent text-foreground hover:bg-accent hover:text-primary" onClick={copyLink}>
                <Copy className="h-4 w-4" /> Copier le lien de ma consultation
              </Button>
              <span className="text-[0.9rem] text-muted-foreground">Ce lien personnel te permet d'y revenir. Ne le partage qu'avec qui tu veux.</span>
            </div>
            {view.status === "pending_payment" && (
              <div className="py-16">
                <p className="text-lg">Nous attendons la confirmation de ton paiement. Cela prend quelques secondes.</p>
                <p className="mt-2 text-muted-foreground">
                  Paiement interrompu ? <Link to="/la-roulotte/" className="text-primary underline underline-offset-4">Revenir à la Roulotte</Link>.
                </p>
              </div>
            )}
            {(view.status === "paid" || view.status === "generating") && <Waiting big={view.type === "grandjeu"} />}
            {(view.status === "failed" || slow) && (
              <p className="mx-auto max-w-xl text-center text-[0.98rem] text-muted-foreground">
                Le résultat tarde un peu : ton analyse demande juste plus de précision. Il te sera adressé par e-mail dès qu'il sera prêt, et il apparaîtra aussi sur cette page.
              </p>
            )}
          </>
        )}
      </main>
      <div className="print:hidden">
      </div>
    </div>
  );
}
