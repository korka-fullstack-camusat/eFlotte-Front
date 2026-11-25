import { useEffect, useRef, useState } from "react";
import { X, Upload, Car, Loader2, CheckCircle2, Info, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { vehiculeService } from "@/services/api";
import type { ResultatImportVehicules } from "@/types";

/**
 * Mise à jour des véhicules depuis l'export Excel (colonne « Reg. № ») :
 * 1. aperçu des plaques absentes de la base, 2. ajout après confirmation.
 * Les véhicules existants (déjà attribués à des comptes) ne sont jamais modifiés.
 */
export default function MajVehiculesModal({ onClose, onAjoutes }: { onClose: () => void; onAjoutes: () => void }) {
  const [fichier, setFichier] = useState<File | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [apercu, setApercu] = useState<ResultatImportVehicules | null>(null);
  const [ajoutes, setAjoutes] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !envoi) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [envoi, onClose]);

  const envoyer = async (appliquer: boolean) => {
    if (!fichier) return;
    setEnvoi(true);
    try {
      const r = await vehiculeService.importerManquants(fichier, appliquer);
      setApercu(r);
      if (appliquer) {
        setAjoutes(r.ajoutes);
        toast.success(`${r.ajoutes} véhicule(s) ajouté(s)`);
        onAjoutes();
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "Lecture du fichier impossible");
    } finally {
      setEnvoi(false);
    }
  };

  const nbManquants = apercu?.manquants.length ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => !envoi && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="majv-titre" onClick={e => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-camublue-900 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center"><Car size={18} className="text-white" /></div>
            <p id="majv-titre" className="text-white font-bold text-sm">Mettre à jour les véhicules</p>
          </div>
          <button onClick={onClose} disabled={envoi} aria-label="Fermer" className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center">
            <X size={14} className="text-white" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {!apercu ? (
            <>
              <p className="flex gap-2 rounded-xl bg-camublue-900/5 p-3 text-sm text-gray-700">
                <Info size={16} className="shrink-0 mt-0.5 text-camublue-900" />
                <span>
                  Importez l'export Excel des véhicules (colonne <span className="font-semibold">Reg. №</span>).
                  Seuls les matricules absents de la plateforme sont ajoutés : les véhicules existants et leurs attributions ne changent pas.
                </span>
              </p>
              <div>
                <input ref={input} type="file" accept=".xlsx" className="hidden"
                  onChange={e => setFichier(e.target.files?.[0] ?? null)} aria-label="Export Excel des véhicules" />
                <button type="button" onClick={() => input.current?.click()}
                  className="w-full rounded-xl border-2 border-dashed border-gray-300 hover:border-camublue-900/50 px-4 py-6 text-sm text-gray-500 flex flex-col items-center gap-1.5">
                  <Upload size={20} className="text-camublue-900" />
                  {fichier ? <span className="font-semibold text-gray-800">{fichier.name}</span> : "Choisir le fichier (.xlsx)"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ["Dans le fichier", apercu.dans_fichier, "text-gray-700"],
                  ["Déjà sur la plateforme", apercu.deja_en_base, "text-gray-600"],
                  [ajoutes !== null ? "Ajoutés" : "Manquants", ajoutes ?? nbManquants, "text-emerald-600"],
                ].map(([l, v, c]) => (
                  <div key={l as string} className="rounded-xl bg-gray-50 px-3 py-2 text-center">
                    <p className={`text-2xl font-bold ${c}`}>{v as number}</p>
                    <p className="text-xs text-gray-500">{l}</p>
                  </div>
                ))}
              </div>

              {ajoutes !== null ? (
                <p className="flex items-center gap-2 text-sm text-emerald-700 font-medium">
                  <CheckCircle2 size={16} /> {ajoutes} véhicule(s) ajouté(s). Ils sont maintenant proposés à l'attribution des comptes chauffeurs.
                </p>
              ) : nbManquants === 0 ? (
                <p className="flex items-center gap-2 text-sm text-emerald-700 font-medium">
                  <CheckCircle2 size={16} /> Tous les véhicules du fichier sont déjà sur la plateforme.
                </p>
              ) : (
                <p className="text-sm text-gray-600">Vérifiez la liste puis cliquez sur « Ajouter » pour les enregistrer.</p>
              )}

              {nbManquants > 0 && (
                <div className="overflow-x-auto rounded-xl border border-gray-100 max-h-[40vh]">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500 sticky top-0">
                      <tr>
                        <th scope="col" className="text-left px-3 py-2">Matricule</th>
                        <th scope="col" className="text-left px-3 py-2">Marque</th>
                        <th scope="col" className="text-left px-3 py-2">Modèle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {apercu.manquants.map(v => (
                        <tr key={v.plaque}>
                          <td className="px-3 py-2 font-semibold text-gray-800">{v.plaque}</td>
                          <td className="px-3 py-2 text-gray-600">{v.marque || "—"}</td>
                          <td className="px-3 py-2 text-gray-600">{v.modele || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {apercu.ignores.length > 0 && (
                <p className="text-xs text-gray-500">
                  Lignes ignorées : {apercu.ignores.map(i => `${i.plaque} (${i.raison.toLowerCase()})`).join(", ")}
                </p>
              )}
            </>
          )}
        </div>

        <div className="shrink-0 border-t border-gray-100 px-6 py-4 flex justify-end gap-2 flex-wrap">
          {!apercu ? (
            <>
              <button onClick={onClose} disabled={envoi} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium hover:bg-gray-50">Annuler</button>
              <button onClick={() => envoyer(false)} disabled={!fichier || envoi}
                className="px-5 py-2.5 rounded-xl bg-camublue-900 hover:bg-camublue-900/90 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50">
                {envoi ? <><Loader2 size={15} className="animate-spin" /> Analyse…</> : <><Upload size={15} /> Analyser le fichier</>}
              </button>
            </>
          ) : ajoutes === null && nbManquants > 0 ? (
            <>
              <button onClick={() => { setApercu(null); setFichier(null); }} disabled={envoi}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium hover:bg-gray-50">Changer de fichier</button>
              <button onClick={() => envoyer(true)} disabled={envoi}
                className="px-5 py-2.5 rounded-xl bg-camublue-900 hover:bg-camublue-900/90 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50">
                {envoi ? <><Loader2 size={15} className="animate-spin" /> Ajout…</> : <><Plus size={15} /> Ajouter {nbManquants} véhicule{nbManquants > 1 ? "s" : ""}</>}
              </button>
            </>
          ) : (
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-camublue-900 text-white text-sm font-semibold">Fermer</button>
          )}
        </div>
      </div>
    </div>
  );
}
