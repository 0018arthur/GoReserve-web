export interface FactureReservationTableResponse {
  trackingId: string;
  montantTotal: number;
  estPaye: boolean;
  modePaiement: string;
  reservationTrackingId: string;
  dateEmission: string;
  nomClient: string;
  telephoneClient: string;
  emailClient: string;
  dateReservation: string;
  heureReservation: string;
}
