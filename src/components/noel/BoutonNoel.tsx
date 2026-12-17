import { choisirAnimation, useAnimationNoel } from "./saison";

/** Petit bouton rond « ❄ » en bas à droite : coupe ou remet toute l'animation de Noël. */
export default function BoutonNoel() {
  const { periode, active } = useAnimationNoel();
  if (!periode) return null;
  const libelle = active ? "Couper l'animation de Noël" : "Activer l'animation de Noël";
  return (
    <button
      type="button"
      onClick={() => choisirAnimation(!active)}
      title={libelle}
      aria-label={libelle}
      aria-pressed={active}
      className={`fixed bottom-3 right-3 z-[45] grid h-6 w-6 place-items-center rounded-full border text-[13px] leading-none shadow-sm transition
        ${active
          ? "border-[#c9a227] bg-[#003c71] text-white"
          : "border-gray-300 bg-white/90 text-gray-400 hover:text-[#003c71] dark:border-white/20 dark:bg-gray-800/90"}`}
    >
      ❄
    </button>
  );
}
