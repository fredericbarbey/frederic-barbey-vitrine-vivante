import { useEffect, useRef } from "react";

// Affiche le contenu recopié du site d'origine, rendu côté serveur pour Google.
// forwardQueryToIframes : transmet les paramètres de l'adresse (UTM) aux cadres, comme l'original.
export function HtmlContent({ html, forwardQueryToIframes = false }: { html: string; forwardQueryToIframes?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const params = window.location.search;
    if (!forwardQueryToIframes || !params || !ref.current) return;
    ref.current.querySelectorAll("iframe").forEach((f) => {
      const sep = f.src.includes("?") ? "&" : "?";
      f.src = f.src + sep + params.substring(1);
    });
  }, [forwardQueryToIframes]);
  return <div ref={ref} className="fb-page-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
