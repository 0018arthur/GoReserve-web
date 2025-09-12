import { ChambreResponse } from "./ChambreResponse";

export interface ReservationChambreResponse{
    trackingId:string;
    dateDebut:Date;
    dateFin: Date;
    statut:string;
    chambres: ChambreResponse[];
    nomUtilisateur:string;
    prenomUtilisateur:string
}