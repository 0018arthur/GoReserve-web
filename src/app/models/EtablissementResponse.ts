export interface EtablissementResponse {
  trackingId: string; 
  nom: string;
  type: string;
  categorie: string;
  localisation: string;
  contact: string;
  nomGerant: string;
  prenomGerant: string;
  gerantTrackingId: string;
  imagesEtablissement: string[];
  imagesLicenceExploitation: string[];
  reservationTable: boolean;
}