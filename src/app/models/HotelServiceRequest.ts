export interface HotelServiceRequest {
  nom: string;
  categorie: string;
  description?: string;
  typePrix: string; // "GRATUIT" | "PAYANT"
  prix?: number;
  duree?: string;
  disponibilite: string; // ex: "H24" | "HEURES_OUVERTURE" | "PERSONNALISE"
  statut: string; // "ACTIF" | "INACTIF"
  reservationRequise: boolean;
  etablissementTrackingId: string;
}


