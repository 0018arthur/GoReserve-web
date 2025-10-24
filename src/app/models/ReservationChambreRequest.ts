import { ServiceReservationChambreRequest } from './ServiceReservationChambreRequest';

export interface ReservationChambreRequest{
    // Dates de séjour
    dateArrivee: Date;
    dateDepart: Date;
    heureArrivee?: string;
    heureDepart?: string;
    
    // Informations sur les invités
    nombreAdultes: number;
    nombreEnfants: number;
    
    // Informations du client
    nomComplet: string;
    email: string;
    telephone: string;
    
    // Informations de réservation
    chambreId: string;
    utilisateurTrackingId: string;
    moyenPaiement: string;
    commentaires?: string;
    
    // Services sélectionnés
    services?: ServiceReservationChambreRequest[];
        
    // Calculs
    total: number;
    nombreNuits: number;
    
    // Montants pour paiement en espèces
    montantPayeEnLigne?: number;
    montantAPayerALArrivee?: number;
    
    // Statut de la réservation
    statut: string;
}

// (Types des services importés depuis ServiceReservationChambreRequest)
