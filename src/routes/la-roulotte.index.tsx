import { createFileRoute } from "@tanstack/react-router";
import { ConsultationOrder } from "@/components/astro/ConsultationOrder";
import { RoulotteHero } from "@/components/astro/RoulotteHero";
import "@/components/astro/roulotte.css";

export const Route = createFileRoute("/la-roulotte/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "La Roulotte de Frédéric Barbey : astrologie, Human Design, tarot et numérologie" },
      {
        name: "description",
        content: "Entre dans La Roulotte : le grand jeu, thème natal, année à venir, tirage de Tarot de Marseille et numérologie. Un compte-rendu complet, imprimable.",
      },
      { property: "og:title", content: "La Roulotte de Frédéric Barbey" },
      { property: "og:description", content: "Astrologie, Human Design, tarot et numérologie réunis pour répondre à ta question. Compte-rendu complet en PDF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.fredericbarbey.com/la-roulotte/" }],
  }),
  component: RoulottePublic,
});

const PROMISES = [
  { title: "Un ciel calculé", text: "Planètes, Ascendant et maisons calculés par un moteur astronomique, à la minute près, avec l'heure exacte de ton lieu de naissance." },
  { title: "Des cartes tirées pour toi", text: "Le tirage du Tarot de Marseille est choisi selon ta question, puis les cartes sont tirées au moment de ta consultation." },
  { title: "Un compte-rendu à garder", text: "Une lecture complète à l'écran, un PDF imprimable, et le lien reçu par e-mail." },
];

function RoulottePublic() {
  return (
    <div className="roulotte min-h-screen">
      <main>
        <RoulotteHero
          eyebrow="Frédéric Barbey"
          title="La Roulotte"
          intro="Pousse le rideau. Assieds-toi. Pose ta question : le ciel, les cartes et les nombres te répondent."
        />
        <section className="roulotte-glow px-5 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
            {PROMISES.map((p) => (
              <div key={p.title} className="text-center">
                <div aria-hidden="true" className="mx-auto mb-4 h-px w-12 bg-primary" />
                <h2 className="font-[family-name:var(--font-serif)] text-2xl">{p.title}</h2>
                <p className="mt-2 text-[1rem] leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="commande" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20 sm:px-6">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.28em] text-primary">Les consultations</p>
          <h2 className="mb-10 mt-2 text-center font-[family-name:var(--font-serif)] text-4xl sm:text-5xl">Choisis ta consultation</h2>
          <ConsultationOrder buyer="visiteur" promo={null} />
        </section>
      </main>
    </div>
  );
}
