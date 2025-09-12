export interface ChambreResponse {
  trackingId: string;
  numero: number;
  type: string;
  prixParNuit: number;
  etat: string;
  nomEtablissement: string;
  localisationEtablissement: string;
  images: string[];
}