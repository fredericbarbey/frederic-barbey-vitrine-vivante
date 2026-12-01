<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Copied WordPress pages live as raw HTML in src/content/*.html, rendered with HtmlContent; keep them verbatim (fidelity to fredericbarbey.com is the goal).
- Original site CSS is kept verbatim in src/fb-site.css; page-specific CSS stays inline inside each content file.
- Site name and identity phrase live only in src/config/site.ts.
- Router uses trailingSlash "always" to match the original URLs.
- A root click handler turns internal <a href="/..."> into client navigation.
- Lot-2+ pages are generated from the original HTML (normalised with html5lib to avoid hydration mismatches) and wrapped in a div carrying the original body classes; `body.` selectors in page styles are rewritten to `.fb-wp-body.`.
- WordPress/Elementor shared CSS lives in src/wp-site.css (loaded before fb-site.css); each page's own Elementor post-<id>.css stays inline in its content file because some contain unscoped rules.
- Forms marked data-fb-nosend are blocked by the root submit handler until sending is explicitly authorized, so choosing a recipient alone never enables delivery.
- Old shop URLs (/boutique, /panier, /commander, /mon-compte and sub-paths) redirect to / via splat routes.
- Georgia headings get a local("Georgia") then Gelasio @font-face in src/styles.css so devices without Georgia render like the original.
- Lot-3 articles and category pages are generated from the original HTML the same way as lot 2; Elementor single-post template post-4352.css stays inline in each article file.
- Server redirects (old shop paths, duplicates, external 301s, missing trailing slash) live in src/start.ts request middleware so crawlers get a single real 301.
- The newsletter destination is centralized in src/config/site.ts and reused by menu links and the legacy-route redirect to keep the destination consistent.
- Sitemap is router-derived (src/lib/sitemap.ts); every route sets staticData.sitemap, matching the pages listed in the original sitemap minus redirects.
- Original tracking is staged in src/lib/original-tracking.ts with exact hostname checks and separate consent/eligibility gates; keep it inactive until those decisions are resolved, to avoid preview traffic and unsafe sensitive-data transmission.
- Contact submissions live in the private Lovable Cloud table contact_submissions; its dedicated server route stores validated input then sends the fixed contact template, keeping messages, recipient and template choice unreachable from browser code.
- Home page (src/content/home.html) is a free design (dark night + gold, Cormorant Garamond/Inter), not a WordPress copy; why: owner gave carte blanche on 2026-12-01.
- All pages use the night+gold theme: content files were colour-remapped (light→night, dark text→cream, gold→#e6b35a) and global overrides sit at the end of src/fb-site.css; why: owner chose this site-wide look on 2026-12-01.
