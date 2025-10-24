import { ChambreResponse } from "./ChambreResponse";
import { ServiceReservationChambreRequest } from "./ServiceReservationChambreRequest";

export interface ReservationChambreResponse{
    trackingId: string;
    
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
    typeChambre: string;
    numeroChambre: number;
    etablissementTrackingId: string;
    etablissementNom: string;
    
    qrCode: string;
    // Images de la chambre
    imagesChambre?: string[];
    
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
    
    // Informations de la chambre (optionnel pour compatibilité)
    chambres?: ChambreResponse[];
}