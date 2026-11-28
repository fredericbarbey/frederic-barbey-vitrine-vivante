// Affiche le contenu recopié du site d'origine, rendu côté serveur pour Google.
export function HtmlContent({ html }: { html: string }) {
  return <div className="fb-page-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
