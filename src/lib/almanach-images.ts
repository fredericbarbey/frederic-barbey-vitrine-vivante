/** Images des lames du Tarot de Marseille utilisées par La Roulotte. */
import { MAJOR_ARCANA } from "./tarot-marseille";

const tarotSlugByName = new Map(MAJOR_ARCANA.map((c) => [c.name, c.slug]));

const modules = import.meta.glob("../assets/almanach/tarot/*.jpg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const bySlug: Record<string, string> = {};
for (const [path, url] of Object.entries(modules)) {
  const m = /tarot\/([^/]+)\.jpg$/.exec(path);
  if (m) bySlug[m[1]!] = url;
}

function slug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x00-\x7F]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const tarotImage = (nameOrSlug: string): string | undefined =>
  bySlug[slug(nameOrSlug)] ?? bySlug[tarotSlugByName.get(nameOrSlug) ?? "\u0000"];
