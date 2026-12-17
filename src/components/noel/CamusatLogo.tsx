import { useLayoutEffect, useRef, useState } from "react";
import ChapeauNoel from "./ChapeauNoel";
import { useAnimationNoel } from "./saison";

/** Boule rouge du logo, en proportion de l'image (camusat-logo.png, 256 × 256). */
const BOULE = { cx: 0.5, cy: 0.5, r: 0.346 };

type Position = { left: number; top: number; width: number };

/**
 * Logo Camusat. Pendant la période des fêtes, un bonnet de Père Noël tombe sur la boule rouge,
 * rebondit, se balance puis s'envole (boucle de 12 s). Hors période : le logo seul, comme avant.
 */
export default function CamusatLogo({ className = "" }: { className?: string }) {
  const { active } = useAnimationNoel();
  const image = useRef<HTMLImageElement>(null);
  const [bonnet, setBonnet] = useState<Position | null>(null);

  useLayoutEffect(() => {
    const img = image.current;
    if (!active || !img) return;
    const calculer = () => {
      // Zone réellement dessinée par l'image en object-contain
      const l = img.clientWidth, h = img.clientHeight;
      const nl = img.naturalWidth || 256, nh = img.naturalHeight || 256;
      const echelle = Math.min(l / nl, h / nh);
      const dl = nl * echelle, dh = nh * echelle;
      const x0 = img.offsetLeft + (l - dl) / 2, y0 = img.offsetTop + (h - dh) / 2;
      const cx = x0 + BOULE.cx * dl, cy = y0 + BOULE.cy * dh, r = BOULE.r * dl;
      // Bonnet (viewBox 64 × 52) : le centre de sa bordure blanche (y ≈ 0,66 × largeur) se pose sur le haut de la boule
      const largeur = r * 1.9;
      setBonnet({ left: cx - largeur * 0.55, top: cy - r * 0.9 - largeur * 0.66, width: largeur });
    };
    calculer();
    const observateur = new ResizeObserver(calculer);
    observateur.observe(img);
    img.addEventListener("load", calculer);
    return () => { observateur.disconnect(); img.removeEventListener("load", calculer); };
  }, [active]);

  const logo = (
    <img ref={image} src="/camusat-logo.png" alt="" aria-hidden="true" width={256} height={256}
      className={`${className} object-contain`} />
  );
  if (!active) return logo;

  return (
    <span className="relative inline-flex shrink-0">
      {logo}
      {bonnet && (
        <span className="pointer-events-none absolute -rotate-[16deg]" style={{ left: bonnet.left, top: bonnet.top, width: bonnet.width }}>
          <ChapeauNoel className="noel-bonnet block w-full drop-shadow-sm" />
        </span>
      )}
    </span>
  );
}
