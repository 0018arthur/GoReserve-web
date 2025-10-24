export interface ServiceReservationChambreRequest {
  serviceTrackingId: string;
  nom: string;
  prix: number;
  nombreJours: number;
  total: number;
  // Optionnel: associer à une réservation existante si nécessaire
  reservationChambreTrackingId?: string;
}


