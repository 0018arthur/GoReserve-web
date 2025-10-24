export interface MenuResponse {
  trackingId: string;
  nom: string;
  categorie: string;
  prix: number;
  tempsPreparation: string;
  description: string;
  etat: string;
  statut: string;
  special: boolean;
  etablissementTrackingId: string;
  nomEtablissement: string;
  localisationEtablissement: string;
  images: string[];
}
