export interface PanierItem {
    trackingIdMenu: string;  // ✅ Correspond au backend
    nom: string;
    prix: number;
    quantite: number;
    imageURL: string;
    // Champs locaux pour l'affichage (non envoyés au backend)
    etablissementTrackingId?: string;
    etablissementNom?: string;
    etablissementAdresse?: string;
  }