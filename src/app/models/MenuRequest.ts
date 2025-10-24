export interface MenuRequest {
  nom: string;
  categorie: string;
  prix: number;
  tempsPreparation: string;
  description: string;
  etat: string;
  statut: string;
  special: boolean;
  etablissementTrackingId: string;
}