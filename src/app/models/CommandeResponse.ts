import { MenuResponse } from "./MenuResponse";

export interface CommandeResponse {
  trackingId: string;             
  dateHeureCommande: string;           
  statut: string;  
  adresseLivraison: string;
  modePaiement: string;            // Ajouté pour la mise à jour
  prixTotal: number;               
  nomUtilisateur: string;         
  prenomUtilisateur: string;      
  utilisateurTrackingId: string;   // Ajouté pour la mise à jour
  panierTrackingId: string;
  livreurTrackingId?: string;      // Livreur assigné à la commande
  nomLivreur?: string;             // Nom du livreur
  prenomLivreur?: string;          // Prénom du livreur
  telephoneLivreur?: string;       // Téléphone du livreur
}
