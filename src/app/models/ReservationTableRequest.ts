export interface ReservationTableRequest {
  dateReservation: Date;
  heureReservation: string;
  nombrePersonnes: number;
  nomClient: string;
  email: string;
  telephone: string;
  statut?: string;
  etablissementTrackingId: string;
  utilisateurTrackingId: string;
}