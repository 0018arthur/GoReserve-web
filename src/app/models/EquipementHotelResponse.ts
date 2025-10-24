export interface EquipementHotelResponse {
  trackingId: string;
  nom: string;
  categorie: string;
  description?: string;
  quantite: number;
  statut: string;
  localisation?: string;
  etablissementTrackingId: string;
  nomEtablissement?: string;
  localisationEtablissement?: string;
}
