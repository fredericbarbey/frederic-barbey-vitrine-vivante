import { useEffect, useState } from "react";
import { BREVO_FORM_URL } from "@/config/site";

// Même déclencheur que la fenêtre Elementor d'origine : défilement vers le bas à 25 %, 3 affichages maximum.
const KEY = "fb-brevo-popup-count";

export function BrevoPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const count = Number(localStorage.getItem(KEY) ?? "0");
    if (count >= 3) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (y > last && max > 0 && y / max >= 0.25) {
        localStorage.setItem(KEY, String(count + 1));
        setOpen(true);
        window.removeEventListener("scroll", onScroll);
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!open) return null;
  return (
    <div className="fb-brevo-popup" role="dialog" aria-modal="true" aria-label="Formulaire d'inscription Brevo" onClick={() => setOpen(false)}>
      <div className="fb-brevo-popup__box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="fb-brevo-popup__close" aria-label="Fermer" onClick={() => setOpen(false)}>×</button>
        <iframe width="540" height="550" src={BREVO_FORM_URL} title="Formulaire d'inscription" style={{ display: "block", marginLeft: "auto", marginRight: "auto", maxWidth: "100%", border: 0 }} allowFullScreen />
      </div>
    </div>
  );
}
