import { useEffect, useId, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MapPin } from "lucide-react";
import { searchBirthPlaces } from "@/lib/astro/astro.functions";
import type { Place } from "@/lib/astro/chart";

export const fieldClass =
  "w-full rounded-lg border border-foreground/30 bg-transparent px-4 py-3 text-[1.05rem] text-foreground placeholder:text-foreground/40 outline-none transition focus:border-primary/70 focus:ring-2 focus:ring-primary/25";

export function placeLabel(p: Place): string {
  return [p.name, p.region, p.country].filter(Boolean).join(", ");
}

/** Champ de ville avec suggestions : le lieu retenu vient toujours de la liste. */
export function PlaceSearch({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: Place | null;
  onChange: (p: Place | null) => void;
  hint?: string;
}) {
  const id = useId();
  const search = useServerFn(searchBirthPlaces);
  const [query, setQuery] = useState(value ? placeLabel(value) : "");
  const [results, setResults] = useState<(Place & { id: string })[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    if (value && query === placeLabel(value)) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const n = ++seq.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const r = await search({ data: { query: q } });
        if (n === seq.current) {
          setResults(r.places);
          setOpen(true);
        }
      } finally {
        if (n === seq.current) setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, value, search]);

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-2 block text-base font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          value={query}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          onChange={(e) => {
            setQuery(e.target.value);
            if (value) onChange(null);
          }}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Commence à écrire la ville"
          className={fieldClass + " pr-10"}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-primary">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
        </span>
      </div>
      {open && results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-border bg-popover text-popover-foreground shadow-[var(--shadow-elegant)]">
          {results.map((r) => (
            <li key={r.id} role="option" aria-selected={false}>
              <button
                type="button"
                className="w-full px-4 py-3 text-left text-[0.98rem] hover:bg-accent focus:bg-accent focus:outline-none"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const { id: _id, ...place } = r;
                  onChange(place);
                  setQuery(placeLabel(place));
                  setOpen(false);
                }}
              >
                <span className="font-semibold">{r.name}</span>
                <span className="text-muted-foreground">{[r.region, r.country].filter(Boolean).length ? `, ${[r.region, r.country].filter(Boolean).join(", ")}` : ""}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && !loading && query.trim().length >= 2 && results.length === 0 && !value && (
        <p className="mt-1 text-[0.85rem] text-muted-foreground">Aucune ville trouvée. Essaie une orthographe plus simple.</p>
      )}
      {hint && <p className="mt-1 text-[0.85rem] text-muted-foreground">{hint}</p>}
    </div>
  );
}
