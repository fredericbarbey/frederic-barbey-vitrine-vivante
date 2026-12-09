import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Check, Loader2, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PlaceSearch, fieldClass, placeLabel } from "./PlaceSearch";
import { CONSULTATION_IMAGES } from "./roulotte-images";
import { startMemberConsultation, startVisitorConsultation } from "@/lib/astro/astro.functions";
import {
  CONSULTATIONS,
  CONSULTATION_ORDER,
  consultationInputSchema,
  consultationPrice,
  includedForMembers,
  type AstroBuyerKind,
  type AstroConsultationType,
  type ConsultationInput,
} from "@/lib/astro/consultations";
import type { Place } from "@/lib/astro/chart";
import { birthToUtc } from "@/lib/astro/time";
import { eurTtc } from "@/lib/pricing";
import { NATAL_GIFT } from "@/lib/astro/natal-gift";
import { BILAN19 } from "@/lib/astro/bilan19";

type PersonDraft = { firstName: string; birthName: string; date: string; time: string; unknownTime: boolean; place: Place | null };
const emptyPerson = (): PersonDraft => ({ firstName: "", birthName: "", date: "", time: "", unknownTime: false, place: null });

const actionClass =
  "h-auto min-h-11 rounded-md border border-primary bg-primary px-5 py-3 text-base font-semibold text-primary-foreground whitespace-normal shadow-none hover:bg-primary/90";
const ghostClass =
  "h-auto min-h-11 rounded-md border border-primary/50 bg-transparent px-5 py-3 text-base font-semibold text-foreground whitespace-normal shadow-none hover:bg-accent hover:text-primary";

function offsetLabel(minutes: number): string {
  const sign = minutes >= 0 ? "+" : "-";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

function PersonFields({
  title,
  value,
  onChange,
  astro,
  oracle,
}: {
  title: string;
  value: PersonDraft;
  onChange: (v: PersonDraft) => void;
  astro: boolean;
  oracle: boolean;
}) {
  return (
    <fieldset className="space-y-5">
      <legend className="mb-1 font-[family-name:var(--font-serif)] text-2xl">{title}</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-base font-semibold">Prénom</label>
          <input value={value.firstName} maxLength={30} onChange={(e) => onChange({ ...value, firstName: e.target.value })} className={fieldClass} placeholder="Ex. : Camille" />
        </div>
        <div>
          <label className="mb-2 block text-base font-semibold">Date de naissance</label>
          <input type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} value={value.date} onChange={(e) => onChange({ ...value, date: e.target.value })} className={fieldClass} />
        </div>
        {oracle && (
          <div className="sm:col-span-2">
            <label className="mb-2 block text-base font-semibold">Prénoms et nom de naissance</label>
            <input value={value.birthName} maxLength={80} onChange={(e) => onChange({ ...value, birthName: e.target.value })} className={fieldClass} placeholder="Ex. : Camille Marie Dupont" />
            <p className="mt-1 text-[0.85rem] text-muted-foreground">Le nom de naissance, pas le nom d'usage, donne les nombres les plus justes.</p>
          </div>
        )}
        {astro && (
          <>
            <div>
              <label className="mb-2 block text-base font-semibold">Heure de naissance</label>
              <input type="time" value={value.time} disabled={value.unknownTime} onChange={(e) => onChange({ ...value, time: e.target.value })} className={fieldClass + " disabled:opacity-40"} />
              <label className="mt-2 flex items-center gap-2 text-[0.95rem] text-foreground/80">
                <Checkbox checked={value.unknownTime} onCheckedChange={(c) => onChange({ ...value, unknownTime: c === true, time: c === true ? "" : value.time })} />
                Je ne connais pas l'heure
              </label>
            </div>
            <PlaceSearch label="Lieu de naissance" value={value.place} onChange={(place) => onChange({ ...value, place })} />
          </>
        )}
      </div>
      {astro && (
        <p className="text-[0.9rem] text-muted-foreground">
          L'heure figure sur l'acte de naissance intégral, à demander à la mairie du lieu de naissance. Elle donne l'Ascendant et les maisons.
        </p>
      )}
    </fieldset>
  );
}

/** Fiche d'une consultation, comme un objet exposé dans la roulotte. */
function ConsultationCard({
  type,
  buyer,
  allIncluded,
  gift,
  promo,
  onChoose,
}: {
  type: AstroConsultationType;
  buyer: AstroBuyerKind;
  allIncluded: boolean;
  /** Offre BILAN19 en cours sur cette fiche : 19 € au lieu du prix visiteur. */
  promo: boolean;
  /** Consultation offerte ponctuellement à ce membre (thème natal jusqu'au 31 octobre). */
  gift: boolean;
  onChoose: () => void;
}) {
  const c = CONSULTATIONS[type];
  const included = buyer === "membre" && includedForMembers(type);
  const big = type === "grandjeu" || included || gift;
  return (
    <article className={`group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-[var(--shadow-elegant)] text-card-foreground ${big ? "md:col-span-2 md:flex-row" : ""}`}>
      <div className={`relative h-48 shrink-0 overflow-hidden sm:h-56 ${big ? "md:h-auto md:w-[45%]" : ""}`}>
        <img src={CONSULTATION_IMAGES[type]} alt="" aria-hidden="true" loading="lazy" width={912} height={1104} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        {gift && <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.28em] text-primary">Notre cadeau pour toi</p>}
        {type === "grandjeu" && <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.28em] text-primary">La consultation la plus complète</p>}
        <h3 className="font-[family-name:var(--font-serif)] text-3xl leading-tight">{c.title}</h3>
        <p className="mt-2 text-lg font-semibold text-primary">
          {included ? "Inclus dans ton abonnement" : allIncluded ? "Inclus dans l'abonnement L'Initiation" : gift ? `Offert jusqu'au ${NATAL_GIFT.lastDayLabel}` : eurTtc(promo ? BILAN19.priceEuros : consultationPrice(type, buyer))}
          {promo && <span className="ml-2 text-sm font-normal text-muted-foreground line-through">{eurTtc(consultationPrice(type, "visiteur"))}</span>}
          {!included && !allIncluded && buyer === "membre" && (
            <span className="ml-2 text-sm font-normal text-muted-foreground line-through">{eurTtc(consultationPrice(type, gift ? "membre" : "visiteur"))}</span>
          )}
        </p>
        <p className="mt-3 text-[1.02rem] leading-relaxed text-muted-foreground">{c.short}</p>
        {gift && <p className="mt-3 text-[1.02rem] leading-relaxed">Une fois, pour toi, à demander avant le {NATAL_GIFT.lastDayLabel} au soir.</p>}
        <ul className="mt-4 space-y-2">
          {c.contents.map((line) => (
            <li key={line} className="flex items-start gap-2 text-[0.98rem] leading-snug">
              <Check className="mt-[0.2rem] h-4 w-4 shrink-0 text-primary" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          {included ? (
            <>
              <Button asChild className={actionClass}>
                <a href="/la-roulotte/">Mon tirage du jour <ArrowRight className="h-4 w-4" /></a>
              </Button>
              <Button asChild variant="outline" className={ghostClass}>
                <a href="/la-roulotte/">Ma numérologie du jour</a>
              </Button>
            </>
          ) : (
            <Button type="button" className={actionClass + " w-full sm:w-auto"} onClick={onChoose}>
              Choisir cette consultation <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export function ConsultationOrder({
  buyer,
  allIncluded = false,
  natalGift = false,
  paidHeading,
  promo = null,
}: {
  buyer: AstroBuyerKind;
  allIncluded?: boolean;
  /** Le membre a droit au thème natal offert (décidé côté serveur). */
  natalGift?: boolean;
  /** Titre affiché entre les consultations incluses et les consultations payantes (membres). */
  paidHeading?: ReactNode;
  /** Lien d'un e-mail du bilan, code vérifié côté serveur : la commande du thème natal s'ouvre directement, à 19 €. */
  promo?: { code: string; deadline: string } | null;
}) {
  const promoOn = promo !== null && buyer === "visiteur";
  const [type, setType] = useState<AstroConsultationType | null>(promoOn ? "natal" : null);
  const [step, setStep] = useState<"choix" | "donnees" | "recap">(promoOn ? "donnees" : "choix");
  const [person, setPerson] = useState<PersonDraft>(emptyPerson);
  const [partner, setPartner] = useState<PersonDraft>(emptyPerson);
  const [residence, setResidence] = useState<Place | null>(null);
  const [question, setQuestion] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const memberCheckout = useServerFn(startMemberConsultation);
  const visitorCheckout = useServerFn(startVisitorConsultation);
  const offeredAll = buyer === "membre" && allIncluded;
  const giftFor = (key: AstroConsultationType) => buyer === "membre" && natalGift && !allIncluded && key === "natal";
  const offered = offeredAll || (type !== null && giftFor(type));
  const promoFor = (key: AstroConsultationType) => promoOn && key === "natal";

  const toInput = (): ConsultationInput | string => {
    if (!type) return "Choisis une consultation.";
    const c = CONSULTATIONS[type];
    const toPerson = (p: PersonDraft) => ({
      firstName: p.firstName.trim(),
      birthName: c.oracle ? p.birthName.trim() : null,
      date: p.date,
      time: c.astro && !p.unknownTime ? p.time || null : null,
      place: c.astro ? p.place : null,
    });
    for (const p of type === "couple" ? [person, partner] : [person]) {
      if (c.astro && !p.place) return "Choisis chaque lieu de naissance dans la liste proposée.";
      if (c.astro && !p.unknownTime && !p.time) return "Indique l'heure de naissance, ou coche « Je ne connais pas l'heure ».";
    }
    const parsed = consultationInputSchema.safeParse({
      type,
      person: toPerson(person),
      partner: type === "couple" ? toPerson(partner) : null,
      residence: c.residence ? residence : null,
      question: c.needsQuestion ? question.trim() : null,
    });
    if (!parsed.success) return parsed.error.issues[0]?.message ?? "Vérifie les informations saisies.";
    if (buyer === "visiteur" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Indique une adresse e-mail valide.";
    return parsed.data;
  };

  const goRecap = () => {
    const r = toInput();
    if (typeof r === "string") return setError(r);
    setError(null);
    setStep("recap");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pay = async () => {
    const r = toInput();
    if (typeof r === "string") return setError(r);
    if (!offered && !consent) return setError("Coche la case de renonciation pour continuer.");
    setError(null);
    setPaying(true);
    try {
      const origin = window.location.origin;
      const res =
        buyer === "membre"
          ? await memberCheckout({ data: { origin, input: r, renonciation: true } })
          : await visitorCheckout({ data: { origin, input: r, renonciation: true, email: email.trim(), ...(promoFor(r.type) && promo ? { offre: promo.code } : {}) } });
      window.location.href = res.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Le paiement n'a pas pu s'ouvrir. Réessaie dans un instant.");
      setPaying(false);
    }
  };

  if (step === "choix" || !type) {
    // Membres : ce qui est inclus dans l'abonnement passe avant les propositions payantes.
    const isIncluded = (key: AstroConsultationType) => (buyer === "membre" && includedForMembers(key)) || giftFor(key);
    const included = CONSULTATION_ORDER.filter(isIncluded);
    const others = CONSULTATION_ORDER.filter((key) => !isIncluded(key));
    const card = (key: AstroConsultationType) => (
      <ConsultationCard
        key={key}
        type={key}
        buyer={buyer}
        allIncluded={offeredAll}
        gift={giftFor(key)}
        promo={promoFor(key)}
        onChoose={() => {
          setType(key);
          setStep("donnees");
          setError(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
    if (included.length > 0 && paidHeading) {
      return (
        <div className="space-y-12">
          <div className="grid gap-6 md:grid-cols-2">{included.map(card)}</div>
          <div>
            {paidHeading}
            <div className="grid gap-6 md:grid-cols-2">{others.map(card)}</div>
          </div>
        </div>
      );
    }
    return <div className="grid gap-6 md:grid-cols-2">{[...included, ...others].map(card)}</div>;
  }

  const c = CONSULTATIONS[type];
  const price = promoFor(type) ? BILAN19.priceEuros : consultationPrice(type, buyer);

  if (step === "donnees") {
    return (
      <div className="mx-auto max-w-3xl space-y-10">
        <Button type="button" variant="ghost" className="h-auto px-0 text-foreground/80 hover:bg-transparent hover:text-primary" onClick={() => setStep("choix")}>
          <ArrowLeft className="h-4 w-4" /> Changer de consultation
        </Button>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">{c.title}</p>
          <h2 className="mt-2 font-[family-name:var(--font-serif)] text-4xl leading-tight">{c.astro ? "Tes données de naissance" : "Toi et ta question"}</h2>
          {promoFor(type) && (
            <p className="mt-3 text-xl font-semibold text-primary">
              {eurTtc(BILAN19.priceEuros)}
              <span className="ml-2 text-base font-normal text-muted-foreground line-through">{eurTtc(consultationPrice(type, "visiteur"))}</span>
              <span className="ml-2 text-base font-normal text-foreground/80">{promo?.deadline}</span>
            </p>
          )}
        </div>
        {c.needsQuestion && (
          <div>
            <label className="mb-2 block text-base font-semibold">{type === "grandjeu" ? "Ta question, ton sujet ou ton thème de vie" : "Ta question"}</label>
            <textarea value={question} maxLength={600} rows={3} onChange={(e) => setQuestion(e.target.value)} className={fieldClass + " resize-none leading-relaxed"} placeholder={c.oracle ? "Ex. : Comment avancer dans ma relation actuelle ?" : "Ex. : Est-ce le bon moment pour changer de métier ?"} />
            {c.oracle && <p className="mt-1 text-[0.85rem] text-muted-foreground">Le tirage est choisi selon ta question : 3 cartes pour une question simple, 5 pour une situation, 7 pour un thème de vie.</p>}
          </div>
        )}
        <PersonFields title={type === "couple" ? "Toi" : "Ta naissance"} value={person} onChange={setPerson} astro={c.astro} oracle={c.oracle} />
        {c.needsPartner && <PersonFields title="Ton ou ta partenaire" value={partner} onChange={setPartner} astro oracle={false} />}
        {c.residence && (
          <PlaceSearch
            label="Ville où tu vis (facultatif)"
            value={residence}
            onChange={setResidence}
            hint="La révolution solaire se calcule au lieu où tu passes ton anniversaire. Sans réponse, nous prenons ton lieu de naissance."
          />
        )}
        {buyer === "visiteur" && (
          <div>
            <label className="mb-2 block text-base font-semibold">Ton adresse e-mail</label>
            <input type="email" value={email} maxLength={255} onChange={(e) => setEmail(e.target.value)} className={fieldClass} placeholder="prenom@exemple.fr" />
            <p className="mt-1 text-[0.85rem] text-muted-foreground">Elle sert au reçu de paiement et à t'envoyer le lien de ton compte-rendu.</p>
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="button" className={actionClass} onClick={goRecap}>
          Vérifier mes informations
        </Button>
      </div>
    );
  }

  const input = toInput() as ConsultationInput;
  const people = [input.person, ...(input.partner ? [input.partner] : [])];
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Button type="button" variant="ghost" className="h-auto px-0 text-foreground/80 hover:bg-transparent hover:text-primary" onClick={() => setStep("donnees")}>
        <ArrowLeft className="h-4 w-4" /> Modifier mes informations
      </Button>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">Récapitulatif</p>
        <h2 className="mt-2 font-[family-name:var(--font-serif)] text-4xl leading-tight">{c.title}</h2>
        <p className="mt-2 text-2xl font-semibold text-primary">
          {offeredAll ? "Inclus dans l'abonnement L'Initiation" : offered ? `Offert jusqu'au ${NATAL_GIFT.lastDayLabel}` : eurTtc(price)}
          {promoFor(type) && <span className="ml-2 text-base font-normal text-muted-foreground line-through">{eurTtc(consultationPrice(type, "visiteur"))}</span>}
          {!offeredAll && buyer === "membre" && (
            <span className="ml-2 text-base font-normal text-muted-foreground line-through">{eurTtc(consultationPrice(type, offered ? "membre" : "visiteur"))}</span>
          )}
        </p>
      </div>
      <div className="space-y-4 rounded-lg border border-border bg-card p-6 text-card-foreground">
        {input.question && <p className="text-[1rem]">{type === "grandjeu" ? "Ta question ou ton thème" : "Ta question"} : « {input.question} »</p>}
        {people.map((p) => {
          const conv = p.time && p.place ? birthToUtc(p.date, p.time, p.place.timezone, p.place.longitude) : null;
          const [y, m, d] = p.date.split("-");
          return (
            <div key={p.firstName + p.date} className="space-y-1">
              <p className="text-lg font-semibold">{p.firstName}</p>
              {p.birthName && <p className="text-[1rem]">Nom de naissance : {p.birthName}</p>}
              <p className="text-[1rem]">Né(e) le {d}/{m}/{y}{c.astro ? (p.time ? ` à ${p.time.replace(":", " h ")}` : ", heure inconnue") : ""}</p>
              {p.place && (
                <>
                  <p className="text-[1rem]">{placeLabel(p.place)}</p>
                  <p className="text-[0.9rem] text-muted-foreground">
                    Coordonnées : {Math.abs(p.place.latitude).toFixed(2)}° {p.place.latitude >= 0 ? "N" : "S"}, {Math.abs(p.place.longitude).toFixed(2)}° {p.place.longitude >= 0 ? "E" : "O"}
                    {conv ? `. Heure légale ce jour-là : ${conv.meanLocalTime ? "heure locale du lieu" : offsetLabel(conv.offsetMinutes)}.` : "."}
                  </p>
                </>
              )}
              {c.astro && !p.time && <p className="text-[0.9rem] text-muted-foreground">Sans heure, la lecture se fait sans Ascendant ni maisons.</p>}
            </div>
          );
        })}
        {input.residence && <p className="text-[1rem]">Ville où tu vis : {placeLabel(input.residence)}</p>}
        {buyer === "visiteur" && <p className="text-[1rem]">Adresse e-mail : {email.trim()}</p>}
      </div>
      <p className="text-[1rem] leading-relaxed text-foreground/85">
        {offered ? "Ta consultation est lancée dès ta validation. " : "Après le paiement, "}
        {c.oracle ? "les cartes sont tirées, tes nombres calculés" : "ta carte du ciel est calculée"}, puis {type === "monciel" ? "tes deux comptes-rendus sont rédigés. Ils s'affichent à l'écran en deux minutes environ, chacun avec son PDF imprimable. Tu reçois aussi un e-mail avec les liens de tes PDF." : "ton compte-rendu est rédigé. Il s'affiche à l'écran en deux minutes environ, avec son PDF imprimable. Tu reçois aussi un e-mail avec le lien de ton PDF."}
        {buyer === "visiteur" ? " Garde bien le lien de la page : il te permet d'y revenir pendant douze mois." : " Il reste ensuite dans ton espace, dans la Roulotte."}
      </p>
      {!offered && (
        <label className="flex items-start gap-3 text-[0.98rem] leading-relaxed">
          <Checkbox className="mt-1" checked={consent} onCheckedChange={(v) => setConsent(v === true)} />
          <span>
            Je demande que ma consultation soit réalisée dès le paiement. Je reconnais perdre mon droit de rétractation une fois le compte-rendu fourni, conformément aux{" "}
            <Link to="/conditions-generales-de-vente/" target="_blank" className="text-primary underline underline-offset-4">
              conditions générales de vente
            </Link>
            .
          </span>
        </label>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="button" className={actionClass} onClick={pay} disabled={paying || (!offered && !consent)}>
        {paying ? <Loader2 className="h-5 w-5 animate-spin" /> : offered ? <Sparkles className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
        {paying ? (offered ? "Lancement…" : "Ouverture du paiement…") : offered ? "Lancer ma consultation" : `Payer ${eurTtc(price)}`}
      </Button>
      {!offered && <p className="text-[0.85rem] text-muted-foreground">Paiement sécurisé par Stripe. Une facture est émise automatiquement.</p>}
    </div>
  );
}
