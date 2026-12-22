import axios from "axios";
import type { DemandePage, DemandeVehicule, StatsDemandes, StatutDemande } from "@/types";

const BASE = "/api/demandes";

/** Enregistre un fichier reçu de l'API sous le nom proposé par le serveur. */
function enregistrer(data: Blob, disposition: string | undefined, defaut: string) {
  const nom = /filename="?([^";]+)"?/.exec(disposition ?? "")?.[1] ?? defaut;
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url; a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const demandeService = {
  list: async (filtres: { nature?: string; statut?: string; q?: string; page: number; page_size: number }): Promise<DemandePage> => {
    const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(BASE, { params })).data;
  },
  stats: async (): Promise<StatsDemandes> => (await axios.get(`${BASE}/stats`)).data,
  maj: async (id: number, statut: StatutDemande, commentaire?: string): Promise<DemandeVehicule> =>
    (await axios.patch(`${BASE}/${id}`, { statut, commentaire })).data,
  /** Excel de toutes les demandes des filtres en cours ; renvoie le nombre de demandes exportées. */
  exporter: async (filtres: { nature?: string; statut?: string; q?: string }): Promise<number> => {
    const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== "" && v != null));
    const r = await axios.get(`${BASE}/excel`, { params, responseType: "blob", timeout: 0 });
    const nombre = Number(r.headers["x-nombre-demandes"] ?? 0);
    if (nombre > 0) enregistrer(r.data, r.headers["content-disposition"], "demandes_chauffeurs.xlsx");
    return nombre;
  },
  supprimer: async (id: number): Promise<void> => { await axios.delete(`${BASE}/${id}`); },
};
