export interface HeuresTravailResponse {
  trackingId: string;
  jourSemaine: string;
  heureOuverture: string;
  heureFermeture: string;
  estFerme: boolean;
  etablissementTrackingId: string;
  nomEtablissement: string;
  localisationEtablissement: string;
}
