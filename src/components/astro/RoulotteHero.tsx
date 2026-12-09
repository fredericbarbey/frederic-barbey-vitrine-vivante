import type { ReactNode } from "react";
import { roulotteEntree } from "./roulotte-images";

/** Entrée de la roulotte : texte sur fond clair, grande photo de la roulotte. */
export function RoulotteHero({ eyebrow, title, intro, children, rounded = false }: { eyebrow: string; title: string; intro: string; children?: ReactNode; rounded?: boolean }) {
  return (
    <header className={rounded ? "" : "px-5 pb-6 pt-24 sm:px-6 sm:pt-28"}>
      <div className={`roulotte-ribbon mx-auto grid overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-[var(--shadow-elegant)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] ${rounded ? "" : "max-w-6xl"}`}>
        <div className="order-2 flex min-w-0 flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 md:order-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-primary">{eyebrow}</p>
          <h1 className="mt-4 font-[family-name:var(--font-serif)] text-4xl leading-[1.05] text-foreground sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">{intro}</p>
          {children}
        </div>
        <div className="relative order-1 h-56 overflow-hidden sm:h-72 md:order-2 md:h-auto md:min-h-[24rem]">
          <img src={roulotteEntree} alt="L'intérieur de la roulotte : rideaux de velours, lampes, boule de cristal et cartes sur la table" width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
    </header>
  );
}
