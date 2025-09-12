
export interface ReservationChambreRequest{
    dateDebut:Date;
    dateFin: Date;
    chambreTrackingIds: string[];
    clientTrackingId: string;
    statut:string;
}