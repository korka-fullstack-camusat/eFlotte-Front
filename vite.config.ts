import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Fichier sans dépendance aux types Node (pas de path / process / __dirname) :
// il se vérifie sans erreur même sans @types/node.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const dossierSrc = decodeURIComponent(new URL("./src", import.meta.url).pathname);

// Renvois vers l'API (port 8050) : /api, et /telechargements (APK de l'application mobile)
const cible = env.VITE_PROXY_TARGET ?? "http://localhost:8050";
// Domaines acceptés par le serveur Vite (protection « Blocked request. This host … is not allowed »).
// localhost et les adresses IP sont toujours acceptés ; autres domaines : VITE_ALLOWED_HOSTS=a.com,b.com
const domaines = ["eflotte.camusatsn.com", ...(env.VITE_ALLOWED_HOSTS ?? "").split(",").map((d) => d.trim()).filter(Boolean)];

const proxy = {
  "/api": { target: cible, changeOrigin: true },
  "/telechargements": { target: cible, changeOrigin: true },
};

// Version web de l'app mobile (public/mobile, iPhone) : /mobile et ses écrans → /mobile/index.html
// (serveur de développement et « vite preview » ; en production Nginx fait de même).
type Requete = { url?: string };
const appMobile = () => {
  const reecrire = (req: Requete, _res: unknown, next: () => void) => {
    const chemin = (req.url ?? "").split("?")[0];
    if (chemin === "/mobile" || (chemin.startsWith("/mobile/") && !chemin.split("/").pop()!.includes("."))) {
      req.url = "/mobile/index.html" + (req.url!.includes("?") ? req.url!.slice(req.url!.indexOf("?")) : "");
    }
    next();
  };
  type Serveur = { middlewares: { use: (f: typeof reecrire) => void } };
  return {
    name: "app-mobile",
    configureServer: (s: Serveur) => { s.middlewares.use(reecrire); },
    configurePreviewServer: (s: Serveur) => { s.middlewares.use(reecrire); },
  };
};

export default defineConfig({
  plugins: [react(), appMobile()],
  resolve: {
    alias: { "@": dossierSrc },
  },
  server: {
    port: 5175,
    host: "0.0.0.0",
    allowedHosts: domaines,
    proxy,
  },
  // « vite preview » : mêmes domaines et renvois
  preview: { port: 5175, host: "0.0.0.0", allowedHosts: domaines, proxy },
});
