export interface ServiceReservationChambreResponse {
  trackingId: string;
  serviceTrackingId: string;
  nom: string;
  prix: number;
  nombreJours: number;
  total: number;
  reservationChambreTrackingId?: string;
}


