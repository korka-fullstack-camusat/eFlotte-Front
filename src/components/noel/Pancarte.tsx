import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import ChapeauNoel from "./ChapeauNoel";
import { EVENEMENT_CONNEXION, messageDesFetes } from "./saison";

const PREMIER_PASSAGE_MS = 1_500;
const CYCLE_MS = 60_000;
const DUREE_BALANCEMENT_MS = 9_000;
const DUREE_REMONTEE_MS = 700;

type Etat = "cachee" | "affichee" | "remontee";

/**
 * Pancarte de vœux suspendue à deux fils dorés : elle descend du haut avec un petit rebond,
 * se balance ~9 s puis remonte. Passe à l'ouverture, juste après la connexion, puis toutes les minutes.
 */
export default function Pancarte() {
  const [etat, setEtat] = useState<Etat>("cachee");
  const etatRef = useRef<Etat>("cachee");
  const minuteries = useRef<number[]>([]);

  const changer = (e: Etat) => { etatRef.current = e; setEtat(e); };
  const vider = () => { minuteries.current.forEach(clearTimeout); minuteries.current = []; };

  const remonter = useCallback(() => {
    if (etatRef.current !== "affichee") return;
    vider();
    changer("remontee");
    minuteries.current.push(window.setTimeout(() => changer("cachee"), DUREE_REMONTEE_MS));
  }, []);

  const descendre = useCallback(() => {
    if (etatRef.current !== "cachee" || document.hidden) return;
    changer("affichee");
    minuteries.current.push(window.setTimeout(remonter, DUREE_BALANCEMENT_MS));
  }, [remonter]);

  useEffect(() => {
    const premier = window.setTimeout(descendre, PREMIER_PASSAGE_MS);
    const cycle = window.setInterval(descendre, CYCLE_MS);
    const apresConnexion = () => window.setTimeout(descendre, 800);
    window.addEventListener(EVENEMENT_CONNEXION, apresConnexion);
    return () => {
      clearTimeout(premier);
      clearInterval(cycle);
      vider();
      window.removeEventListener(EVENEMENT_CONNEXION, apresConnexion);
    };
  }, [descendre]);

  if (etat === "cachee") return null;
  const { titre, texte } = messageDesFetes();

  return (
    <div
      role="status"
      className={`pointer-events-none fixed left-1/2 top-0 z-[55] w-[min(92vw,26rem)] -translate-x-1/2
        ${etat === "affichee" ? "noel-pancarte-descente" : "noel-pancarte-remontee"}`}
    >
      <div className="noel-pancarte-balance">
        {/* Fils dorés */}
        <div className="relative h-7">
          <span className="absolute bottom-0 left-[18%] top-0 w-px bg-[#c9a227]" />
          <span className="absolute bottom-0 right-[18%] top-0 w-px bg-[#c9a227]" />
        </div>
        <div className="pointer-events-auto relative rounded-xl border-2 border-[#c9a227] bg-[#003c71] px-5 py-3.5 pr-10 text-white shadow-2xl">
          <span className="absolute -top-[3px] left-[18%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#c9a227]" />
          <span className="absolute -top-[3px] right-[18%] h-1.5 w-1.5 translate-x-1/2 rounded-full bg-[#c9a227]" />
          <ChapeauNoel className="absolute -left-6 -top-7 w-14 -rotate-[24deg] drop-shadow" />
          <p className="text-base font-bold">🎄 {titre}</p>
          <p className="mt-0.5 text-sm text-white/85">{texte}</p>
          <button
            type="button"
            onClick={remonter}
            className="absolute right-2 top-2 rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
