import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import ChapeauNoel from "./ChapeauNoel";
import { estPeriodeDesFetes, messageDesFetes } from "./saison";

/** Toutes les minutes, le bandeau descend du haut de l'écran, reste quelques secondes puis remonte. */
const CYCLE_MS = 60_000;
const DUREE_AFFICHAGE_MS = 8_000;
const PREMIER_PASSAGE_MS = 1_500;

export default function BandeauNoel() {
  const [ouvert, setOuvert] = useState(false);
  const minuterieFermeture = useRef<number>();

  useEffect(() => {
    if (!estPeriodeDesFetes()) return;
    const descendre = () => {
      setOuvert(true);
      window.clearTimeout(minuterieFermeture.current);
      minuterieFermeture.current = window.setTimeout(() => setOuvert(false), DUREE_AFFICHAGE_MS);
    };
    const premier = window.setTimeout(descendre, PREMIER_PASSAGE_MS);
    const cycle = window.setInterval(descendre, CYCLE_MS);
    return () => {
      window.clearTimeout(premier);
      window.clearInterval(cycle);
      window.clearTimeout(minuterieFermeture.current);
    };
  }, []);

  if (!estPeriodeDesFetes()) return null;
  const { titre, texte } = messageDesFetes();

  return (
    <div
      role="status"
      aria-hidden={!ouvert}
      className={`fixed top-8 left-1/2 z-[60] w-[min(92vw,26rem)] -translate-x-1/2 transition-transform duration-700
        ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none
        ${ouvert ? "translate-y-0" : "-translate-y-[calc(100%+4rem)] pointer-events-none"}`}
    >
      <div className="relative rounded-xl bg-camublue-900 px-5 py-4 pr-10 text-white shadow-2xl ring-2 ring-white/80">
        <ChapeauNoel className="absolute -top-7 -left-6 w-14 -rotate-[24deg] drop-shadow" />
        <p className="font-bold text-base">🎄 {titre}</p>
        <p className="mt-0.5 text-sm text-white/85">{texte}</p>
        <button
          type="button"
          onClick={() => setOuvert(false)}
          className="absolute top-2 right-2 rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
          aria-label="Fermer"
          tabIndex={ouvert ? 0 : -1}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
