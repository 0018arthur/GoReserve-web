export interface ReservationTableRequest {
  date: string;
  heure: string;
  nombreDePersonnes: number;
  statut: string;
  clientTrackingId: string;
  tableTrackingIds: string[];
}