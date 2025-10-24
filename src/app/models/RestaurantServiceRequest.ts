export interface RestaurantServiceRequest {
  nom: string;
  description?: string;
  typePrix: string;
  disponibilite: string;
  statut: string;
  reservationRequise: boolean;
  etablissementTrackingId: string;
}
