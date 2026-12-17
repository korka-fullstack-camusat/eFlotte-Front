import { useEffect, useState } from "react";

const COULEURS = ["#e53935", "#c9a227", "#ffffff", "#2e9d4f", "#1e88e5"];
const ESPACEMENT = 22;

/** Guirlande de petites lumières qui scintillent tout en haut de l'écran. */
export default function Guirlande() {
  const [nombre, setNombre] = useState(() => Math.ceil(window.innerWidth / ESPACEMENT));
  useEffect(() => {
    const maj = () => setNombre(Math.ceil(window.innerWidth / ESPACEMENT));
    window.addEventListener("resize", maj);
    return () => window.removeEventListener("resize", maj);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[36] h-2 overflow-hidden">
      <div className="absolute inset-x-0 top-[2px] h-px bg-[#c9a227]/60" />
      <div className="flex h-full items-center justify-around">
        {Array.from({ length: nombre }, (_, i) => (
          <span
            key={i}
            className="noel-lumiere h-[5px] w-[5px] rounded-full"
            style={{
              backgroundColor: COULEURS[i % COULEURS.length],
              boxShadow: `0 0 4px ${COULEURS[i % COULEURS.length]}`,
              animationDelay: `${(i * 0.37) % 2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
