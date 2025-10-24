export interface CommandeRequest{
  adresseLivraison : string;
  modePaiement : string;
  statut?: string;
  prixTotal: number;
  utilisateurTrackingId: string;
  panierTrackingId: string;
  livreurTrackingId?: string;  // Livreur assigné à la commande
}