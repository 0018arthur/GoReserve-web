export interface FactureReservationTableRequest {
  montantTotal: number;
  estPaye: boolean;
  modePaiement: string;
  reservationTrackingId: string;
}
