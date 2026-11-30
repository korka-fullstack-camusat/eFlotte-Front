import { useEffect, useState } from "react";
import { KeyRound, Loader2, MessageSquare, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import { userService } from "@/services/api";
import type { UserAccount } from "@/types";

/**
 * Validation avant réinitialisation : le mot de passe redevient celui par défaut,
 * la personne est prévenue par SMS et doit en choisir un nouveau à la prochaine connexion.
 */
export default function ReinitialiserMotDePasseModal({ user, motDePasseDefaut, onClose, onFait }: {
  user: UserAccount;
  motDePasseDefaut: string;
  onClose: () => void;
  onFait: () => void;
}) {
  const [envoi, setEnvoi] = useState(false);
  const nom = user.full_name || user.username;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !envoi) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [envoi, onClose]);

  const reinitialiser = async () => {
    setEnvoi(true);
    try {
      const r = await userService.reinitialiserMotDePasse(user.id);
      if (r.sms === "ENVOYE") {
        toast.success(`Mot de passe réinitialisé · SMS envoyé au ${r.telephone}`, { duration: 6000 });
      } else {
        toast(`Mot de passe réinitialisé, mais SMS non envoyé (${r.message ?? r.sms}). Transmettez à ${nom} : identifiant « ${r.username} », mot de passe « ${r.mot_de_passe_initial} ».`,
          { icon: "⚠️", duration: 12000 });
      }
      onFait();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "Réinitialisation impossible");
      setEnvoi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => !envoi && onClose()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="reinit-titre" aria-describedby="reinit-texte" onClick={e => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <KeyRound size={20} className="text-amber-600" aria-hidden />
          </div>
          <div className="min-w-0">
            <p id="reinit-titre" className="font-bold text-gray-900">Réinitialiser le mot de passe ?</p>
            <p className="text-sm text-gray-600 mt-0.5 truncate">
              <span className="font-semibold text-gray-800">{nom}</span> · {user.username}
            </p>
            <ul id="reinit-texte" className="text-sm text-gray-600 mt-3 space-y-1.5">
              <li>Le mot de passe redevient <span className="font-semibold text-gray-800">{motDePasseDefaut || "le mot de passe par défaut"}</span>.</li>
              <li>À sa prochaine connexion, {nom} devra choisir un nouveau mot de passe.</li>
            </ul>
            {user.telephone ? (
              <p className="mt-3 flex items-center gap-1.5 text-sm text-camublue-900">
                <MessageSquare size={14} className="shrink-0" aria-hidden /> Un SMS sera envoyé au {user.telephone}.
              </p>
            ) : (
              <p className="mt-3 flex items-start gap-1.5 text-sm text-amber-700">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" aria-hidden /> Aucun numéro de téléphone : pas de SMS, transmettez le mot de passe vous-même.
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2 mt-6">
          <button onClick={onClose} disabled={envoi} autoFocus
            className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50">Annuler</button>
          <button onClick={reinitialiser} disabled={envoi}
            className="flex-1 bg-camublue-900 hover:bg-camublue-900/90 text-white rounded-xl py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
            {envoi ? <Loader2 size={15} className="animate-spin" /> : <KeyRound size={15} />} Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}
