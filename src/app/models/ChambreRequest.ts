export interface ChambreRequest{
    numero: number;
    type: string;
    prixParNuit: number;
    prixReservation: number;
    capacite: number;
    description: string;
    surface: number;
    etage: number;
    vue: string;
    etat: string;
    wifi: boolean;
    statut?: string;
    etablissementTrackingId: string;
}