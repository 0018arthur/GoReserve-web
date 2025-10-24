
export interface ReservationTableResponse {
  trackingId: string;
  dateReservation: string;
  heureReservation: string;
  nombrePersonnes: number;
  nomClient: string;
  email: string;
  telephone: string;
  statut: string;
  etablissementTrackingId: string;
  etablissementNom: string;
  utilisateurTrackingId: string;
}