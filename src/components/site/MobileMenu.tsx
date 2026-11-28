import { useEffect, useState } from "react";
import { MOBILE_MENU, SITE_NAME } from "@/config/site";

function isMobileContext() {
  return (
    window.innerWidth <= 1100 ||
    /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    matchMedia("(pointer:coarse)").matches ||
    matchMedia("(hover:none)").matches
  );
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const apply = () => document.body.classList.toggle("fb-force-mobile-menu", isMobileContext());
    apply();
    window.addEventListener("resize", apply, { passive: true });
    window.addEventListener("orientationchange", apply, { passive: true });
    return () => {
      window.removeEventListener("resize", apply);
      window.removeEventListener("orientationchange", apply);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("fb-mobile-v2-open", open);
  }, [open]);

  return (
    <>
      <div className="fb-mobile-v2-bar" aria-label={`Menu mobile ${SITE_NAME}`}>
        <a className="fb-mobile-v2-brand" href="/">{SITE_NAME}</a>
        <button
          className="fb-mobile-v2-toggle"
          type="button"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-controls="fb-mobile-v2-panel"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <i aria-hidden="true" />
        </button>
      </div>
      <div className="fb-mobile-v2-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />
      <nav id="fb-mobile-v2-panel" className="fb-mobile-v2-panel" aria-label="Navigation mobile">
        <div className="fb-mobile-v2-title">Menu</div>
        <div className="fb-mobile-v2-links">
          {MOBILE_MENU.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              {...("newTab" in l ? { target: "_blank", rel: "noopener" } : {})}
            >
              {l.label}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}
