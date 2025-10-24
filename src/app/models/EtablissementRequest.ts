export interface EtablissementRequest {
  nom: string;
  type: string;
  categorie: string;
  localisation: string;
  contact: string;
  gerantTrackingId: string;
  reservationTable: boolean;
}