import { useSyncExternalStore } from "react";

/**
 * Animation de Noël : active du 1er décembre au 6 janvier inclus, calculé sur la date du jour.
 * Hors de cette période, rien ne s'affiche et le logo reste identique.
 */

/** Date du jour. En développement, `localStorage.eflotte_noel_date = "2027-01-10"` permet de simuler une autre date. */
export function aujourdhui(): Date {
  if (import.meta.env.DEV) {
    const simulee = localStorage.getItem("eflotte_noel_date");
    if (simulee) return new Date(`${simulee}T12:00:00`);
  }
  return new Date();
}

export function estPeriodeDesFetes(jour = aujourdhui()): boolean {
  const mois = jour.getMonth(); // 0 = janvier, 11 = décembre
  return mois === 11 || (mois === 0 && jour.getDate() <= 6);
}

/** Texte de la pancarte : Noël jusqu'au 26 décembre, puis bonne année. */
export function messageDesFetes(jour = aujourdhui()): { titre: string; texte: string } {
  if (jour.getMonth() === 11 && jour.getDate() <= 26) {
    return { titre: "Joyeux Noël !", texte: "CAMUSAT vous souhaite de joyeuses fêtes de fin d'année." };
  }
  const annee = jour.getMonth() === 11 ? jour.getFullYear() + 1 : jour.getFullYear();
  return { titre: `Bonne année ${annee} !`, texte: `CAMUSAT vous souhaite une excellente année ${annee}, pleine de réussite.` };
}

/* ── Bouton ❄ : choix de l'utilisateur, mémorisé ─────────────────────────── */

const CLE = "eflotte_noel";
const EVENEMENT = "eflotte:noel";

function lireChoix(): boolean {
  const choix = localStorage.getItem(CLE);
  if (choix === "on") return true;
  if (choix === "off") return false;
  // Sans choix explicite, on respecte la demande « moins d'animations » du système
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function abonner(rappel: () => void) {
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", rappel);
  };
}

export function choisirAnimation(active: boolean) {
  localStorage.setItem(CLE, active ? "on" : "off");
  window.dispatchEvent(new Event(EVENEMENT));
}

/** Vrai si l'animation doit tourner : période des fêtes et non coupée par l'utilisateur. */
export function useAnimationNoel(): { periode: boolean; active: boolean } {
  const choix = useSyncExternalStore(abonner, lireChoix);
  const periode = estPeriodeDesFetes();
  return { periode, active: periode && choix };
}

/** Signalé par la connexion : la pancarte repasse juste après. */
export const EVENEMENT_CONNEXION = "eflotte:connexion";
