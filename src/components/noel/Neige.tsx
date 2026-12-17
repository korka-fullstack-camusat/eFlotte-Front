import { useEffect, useRef } from "react";

type Flocon = { x: number; y: number; r: number; vitesse: number; phase: number; amplitude: number };

/** Neige en arrière-plan : canvas plein écran que les clics traversent, sous les fenêtres modales. */
export default function Neige() {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = toile.current!;
    const ctx = canvas.getContext("2d")!;
    let flocons: Flocon[] = [];
    let largeur = 0, hauteur = 0, image = 0, precedent = 0;

    const nouveauFlocon = (y: number): Flocon => ({
      x: Math.random() * largeur, y,
      r: 1.2 + Math.random() * 2.3,
      vitesse: 18 + Math.random() * 32,          // 18 à 50 px/s
      phase: Math.random() * Math.PI * 2,
      amplitude: 8 + Math.random() * 18,
    });

    const dimensionner = () => {
      const dpr = window.devicePixelRatio || 1;
      largeur = window.innerWidth; hauteur = window.innerHeight;
      canvas.width = largeur * dpr; canvas.height = hauteur * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nombre = Math.max(25, Math.min(70, Math.round((largeur * hauteur) / 22000)));
      flocons = flocons.slice(0, nombre);
      while (flocons.length < nombre) flocons.push(nouveauFlocon(Math.random() * hauteur));
    };

    const couleur = () => document.documentElement.classList.contains("dark")
      ? "rgba(255, 255, 255, 0.75)"
      : "rgba(0, 60, 113, 0.28)";

    const dessiner = (t: number) => {
      const dt = Math.min(0.1, (t - precedent) / 1000 || 0);
      precedent = t;
      ctx.clearRect(0, 0, largeur, hauteur);
      ctx.fillStyle = couleur();
      ctx.beginPath();
      for (const f of flocons) {
        f.y += f.vitesse * dt;
        f.phase += dt * 0.8;
        if (f.y - f.r > hauteur) Object.assign(f, nouveauFlocon(-5));
        const x = f.x + Math.sin(f.phase) * f.amplitude;
        ctx.moveTo(x + f.r, f.y);
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
      image = requestAnimationFrame(dessiner);
    };

    const demarrer = () => {
      cancelAnimationFrame(image);
      precedent = performance.now();
      image = requestAnimationFrame(dessiner);
    };
    // Onglet caché : on arrête de dessiner
    const visibilite = () => (document.hidden ? cancelAnimationFrame(image) : demarrer());

    dimensionner();
    demarrer();
    window.addEventListener("resize", dimensionner);
    document.addEventListener("visibilitychange", visibilite);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("resize", dimensionner);
      document.removeEventListener("visibilitychange", visibilite);
    };
  }, []);

  return <canvas ref={toile} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[35] h-full w-full" />;
}
