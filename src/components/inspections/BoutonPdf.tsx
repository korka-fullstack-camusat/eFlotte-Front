import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { inspectionService } from "@/services/inspections";

/** Télécharge le rapport en PDF. `variante` : "clair" (sur fond bleu) ou "ligne" (dans un tableau) ; label vide = icône seule. */
export default function BoutonPdf({ rapportId, variante = "ligne", label = "PDF" }: {
  rapportId: number; variante?: "clair" | "ligne"; label?: string;
}) {
  const [envoi, setEnvoi] = useState(false);
  const telecharger = async () => {
    setEnvoi(true);
    try {
      await inspectionService.telechargerPdf(rapportId);
    } catch {
      toast.error("Export PDF impossible");
    } finally {
      setEnvoi(false);
    }
  };
  const style = variante === "clair"
    ? "bg-white/20 hover:bg-white/30 text-white"
    : "border border-camublue-900/30 text-camublue-900 hover:bg-camublue-900/5";
  return (
    <button type="button" onClick={telecharger} disabled={envoi} aria-label="Télécharger le rapport en PDF" title="Télécharger en PDF"
      className={`inline-flex items-center gap-1.5 ${label ? "px-3" : "px-2"} py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-60 ${style}`}>
      {envoi ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <FileDown size={13} aria-hidden />}{label && <span>{label}</span>}
    </button>
  );
}
