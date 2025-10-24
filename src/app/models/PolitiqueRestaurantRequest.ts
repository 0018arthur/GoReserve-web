export interface PolitiqueRestaurantRequest {
  titre: string;
  categorie: string;
  description: string;
  contenu: string;
  priorite: string;
  applicableA: string;
  dateEffet?: string;
  dateExpiration?: string;
  statut: string;
  etablissementTrackingId: string;
}
