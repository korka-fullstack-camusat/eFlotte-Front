import { useEffect, useState } from "react";
import { Download, Smartphone, ShieldCheck, Loader2, Share, PlusSquare } from "lucide-react";
import Marque from "@/components/brand/Marque";

/**
 * Page publique /app : lien à partager aux chauffeurs.
 *  - Android : téléchargement de l'APK (telechargements/eflotte-camusat.apk sur le serveur).
 *  - iPhone / iPad : version web de l'app (/mobile/, même app que sur Android) à ajouter à
 *    l'écran d'accueil ; ?installer=1 y affiche l'aide « Partager → Sur l'écran d'accueil ».
 */
const APK = "/telechargements/eflotte-camusat.apk";
const APP_WEB = "/mobile/?installer=1";

const estIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

type Infos = { etat: "chargement" } | { etat: "absent" } | { etat: "ok"; taille: number | null; date: string | null };

const formatTaille = (o: number) => `${(o / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default function AppMobilePage() {
  const [infos, setInfos] = useState<Infos>({ etat: "chargement" });
  const [ios] = useState(estIOS);

  useEffect(() => {
    document.title = "Télécharger l'application eFlotte";
    // Taille et date de mise en ligne lues sur le fichier lui-même (sans le télécharger)
    fetch(APK, { method: "HEAD", cache: "no-store" })
      .then(r => {
        const type = r.headers.get("content-type") ?? "";
        if (!r.ok || type.includes("text/html")) return setInfos({ etat: "absent" });
        const taille = Number(r.headers.get("content-length")) || null;
        setInfos({ etat: "ok", taille, date: r.headers.get("last-modified") });
      })
      .catch(() => setInfos({ etat: "absent" }));
  }, []);


  return (
    <div className="min-h-screen bg-gradient-to-b from-camublue-900/5 to-white flex flex-col items-center justify-center px-4 py-10">
      <Marque taille="lg" className="mb-8" />

      <main className="w-full max-w-md bg-white rounded-3xl shadow-lg ring-1 ring-gray-100 p-6 sm:p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-camublue-900/10 flex items-center justify-center mb-4">
          <Smartphone size={32} className="text-camublue-900" aria-hidden />
        </div>
        <h1 className="text-2xl font-extrabold text-camublue-900">Application mobile eFlotte</h1>
        <p className="text-gray-500 text-sm mt-2">
          Checklists véhicule, demandes (remontée, panne, vidange) et notifications pour les chauffeurs Camusat.
        </p>

        {ios ? (
          <>
            <a href={APP_WEB}
              className="mt-6 w-full inline-flex items-center justify-center gap-2.5 bg-camublue-900 hover:bg-camublue-900/90 text-white font-bold text-base rounded-2xl py-4 shadow-md active:scale-[0.98] transition focus:outline-none focus-visible:ring-4 focus-visible:ring-camublue-900/30">
              <Download size={20} aria-hidden /> Installer sur l'iPhone
            </a>
            <ol className="mt-5 text-left text-sm text-gray-600 space-y-2.5">
              <li className="flex gap-2.5"><span className="font-bold text-camublue-900">1.</span>Touchez le bouton ci-dessus : l'application s'ouvre dans Safari.</li>
              <li className="flex gap-2.5"><span className="font-bold text-camublue-900">2.</span>
                <span>Touchez <Share size={15} className="inline -mt-0.5 text-camublue-900" aria-label="Partager" /> <strong>Partager</strong>, puis <PlusSquare size={15} className="inline -mt-0.5 text-camublue-900" aria-hidden /> <strong>« Sur l'écran d'accueil »</strong> et <strong>Ajouter</strong>.</span></li>
              <li className="flex gap-2.5"><span className="font-bold text-camublue-900">3.</span>Ouvrez eFlotte depuis l'écran d'accueil et connectez-vous avec vos identifiants reçus par SMS.</li>
            </ol>
            <p className="mt-3 text-xs text-gray-400">iPhone et iPad · à ouvrir avec Safari</p>
          </>
        ) : infos.etat === "absent" ? (
          <p className="mt-6 rounded-xl bg-amber-50 ring-1 ring-amber-200 text-amber-800 text-sm font-medium p-4" role="status">
            L'application n'est pas encore disponible au téléchargement. Réessayez plus tard.
          </p>
        ) : (
          <>
            <a href={APK} download="eFlotte-Camusat.apk" aria-disabled={infos.etat === "chargement"}
              className="mt-6 w-full inline-flex items-center justify-center gap-2.5 bg-camublue-900 hover:bg-camublue-900/90 text-white font-bold text-base rounded-2xl py-4 shadow-md active:scale-[0.98] transition focus:outline-none focus-visible:ring-4 focus-visible:ring-camublue-900/30">
              {infos.etat === "chargement" ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Download size={20} aria-hidden />}
              Télécharger l'application
            </a>
            <p className="mt-2 text-xs text-gray-400">
              Android
              {infos.etat === "ok" && infos.taille ? ` · ${formatTaille(infos.taille)}` : ""}
              {infos.etat === "ok" && infos.date ? ` · mise à jour le ${formatDate(infos.date)}` : ""}
            </p>
          </>
        )}

        <p className="mt-4 text-xs text-gray-400">
          {ios ? <>Téléphone Android ? <a href={APK} download="eFlotte-Camusat.apk" className="underline">Télécharger l'APK</a></>
            : <>iPhone ? Ouvrez cette page dans Safari sur l'iPhone.</>}
        </p>

        <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-gray-400">
          <ShieldCheck size={14} aria-hidden /> Application interne Camusat Sénégal
        </p>
      </main>


    </div>
  );
}
