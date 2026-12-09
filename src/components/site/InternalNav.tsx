import { INTERNAL_MENU, SITE_NAME } from "@/config/site";

export function InternalNav() {
  return (
    <nav className="fb-internal-text-menu-final" aria-label={`Navigation principale ${SITE_NAME}`}>
      <div className="fb-internal-text-menu-final__inner">
        <a className="fb-internal-text-menu-final__brand" href="/">{SITE_NAME}</a>
        <div className="fb-internal-text-menu-final__links">
          {INTERNAL_MENU.map((l) => (
            <a key={l.label} href={l.href} {...("newTab" in l ? { target: "_blank", rel: "noopener" } : {})}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
