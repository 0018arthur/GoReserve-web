export interface PolitiqueRestaurantResponse {
  trackingId: string;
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
  nomEtablissement: string;
  localisationEtablissement: string;
}
