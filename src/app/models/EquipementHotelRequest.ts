export interface EquipementHotelRequest {
  nom: string;
  categorie: string;
  description?: string;
  quantite: number;
  statut: string;
  localisation?: string;
  etablissementTrackingId: string;
}
