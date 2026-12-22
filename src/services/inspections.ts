import axios from "axios";
import type {
  ChecklistModele, MonEspace, NouveauRapportPayload, RapportDetail, RapportPage,
  RapportsFilters, RelanceChecklist, StatsInspections, SuiviChauffeur, VehiculeMini,
} from "@/types";

const BASE = "/api/inspections";

/** Enregistre un fichier reçu de l'API (nom donné par le serveur, sinon `defaut`). */
function enregistrer(data: Blob, disposition: string | undefined, defaut: string) {
  const nom = /filename="?([^";]+)"?/.exec(disposition ?? "")?.[1] ?? defaut;
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url; a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const inspectionService = {
  // ── Commun ──
  modele: async (): Promise<ChecklistModele> => (await axios.get(`${BASE}/modele`)).data,
  get: async (id: number): Promise<RapportDetail> => (await axios.get(`${BASE}/rapports/${id}`)).data,
  /** Photo en blob : les <img> ne peuvent pas envoyer le jeton d'authentification. */
  photo: async (id: number, position: string): Promise<Blob> =>
    (await axios.get(`${BASE}/rapports/${id}/photos/${position}`, { responseType: "blob" })).data,

  // ── App chauffeur ──
  moi: async (): Promise<MonEspace> => (await axios.get(`${BASE}/moi`)).data,
  vehicules: async (): Promise<VehiculeMini[]> => (await axios.get(`${BASE}/vehicules`)).data,
  mesRapports: async (page: number, page_size: number): Promise<RapportPage> =>
    (await axios.get(`${BASE}/mes-rapports`, { params: { page, page_size } })).data,
  envoyer: async (payload: NouveauRapportPayload, photos: Record<string, Blob>): Promise<RapportDetail> => {
    const form = new FormData();
    form.append("data", JSON.stringify(payload));
    for (const [position, blob] of Object.entries(photos)) {
      form.append(`photo_${position}`, blob, `${position}.jpg`);
    }
    return (await axios.post(`${BASE}/rapports`, form)).data;
  },

  changerMotDePasse: async (ancien: string, nouveau: string): Promise<void> => {
    await axios.post("/api/auth/me/mot-de-passe", { ancien, nouveau });
  },

  // ── Plateforme ──
  stats: async (): Promise<StatsInspections> => (await axios.get(`${BASE}/stats`)).data,
  suivi: async (): Promise<SuiviChauffeur[]> => (await axios.get(`${BASE}/suivi`)).data,
  list: async (filters: RapportsFilters & { page: number; page_size: number }): Promise<RapportPage> => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "" && v != null));
    return (await axios.get(`${BASE}/rapports`, { params })).data;
  },
  /** Rapport complet en PDF (téléchargé). */
  telechargerPdf: async (id: number): Promise<void> => {
    const r = await axios.get(`${BASE}/rapports/${id}/pdf`, { responseType: "blob", timeout: 0 });
    enregistrer(r.data, r.headers["content-disposition"], `checklist_${id}.pdf`);
  },
  /** Excel complet des checklists (filtres de la liste) ; renvoie le nombre de checklists exportées. */
  exporterChecklists: async (filters: RapportsFilters & { user_id?: number }): Promise<number> => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "" && v != null));
    const r = await axios.get(`${BASE}/checklists/excel`, { params, responseType: "blob", timeout: 0 });
    const nombre = Number(r.headers["x-nombre-checklists"] ?? 0);
    if (nombre > 0) enregistrer(r.data, r.headers["content-disposition"], "checklists.xlsx");
    return nombre;
  },
  /** Excel des points critiques non conformes (filtres de la liste) ; renvoie le nombre d'incidents. */
  exporterIncidents: async (filters: Omit<RapportsFilters, "statut">): Promise<number> => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "" && v != null));
    const r = await axios.get(`${BASE}/incidents/excel`, { params, responseType: "blob", timeout: 0 });
    const nombre = Number(r.headers["x-nombre-incidents"] ?? 0);
    if (nombre > 0) enregistrer(r.data, r.headers["content-disposition"], "incidents_critiques.xlsx");
    return nombre;
  },
  relancer: async (user_id: number, message?: string): Promise<RelanceChecklist> =>
    (await axios.post(`${BASE}/relances`, { user_id, message })).data,
  relancerEnRetard: async (message?: string): Promise<{ relances: number; sms?: number }> =>
    (await axios.post(`${BASE}/relances/en-retard`, { message })).data,
};
