export interface RestaurantServiceResponse {
  trackingId: string;
  nom: string;
  description?: string;
  typePrix: string;
  disponibilite: string;
  statut: string;
  reservationRequise: boolean;
  etablissementTrackingId: string;
  nomEtablissement: string;
  localisationEtablissement: string;
}
