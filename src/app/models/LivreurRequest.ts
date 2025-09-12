export interface LivreurRequest {
    trackingId: string;
    moyenTransport: string;
    matriculeVehicule: string;
    disponibilite: boolean;
    utilisateurTrackingId: string;
}