export interface HotelServiceResponse {
  trackingId: string;
  nom: string;
  categorie: string;
  description?: string;
  typePrix: string; // "GRATUIT" | "PAYANT"
  prix?: number;
  duree?: string;
  disponibilite: string;
  statut: string; // "ACTIF" | "INACTIF"
  reservationRequise: boolean;
  etablissementTrackingId: string;
  nomEtablissement: string;
  localisationEtablissement: string;
}


