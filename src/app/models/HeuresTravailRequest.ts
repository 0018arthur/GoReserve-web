export interface HeuresTravailRequest {
  jourSemaine: string;
  heureOuverture: string;
  heureFermeture: string;
  estFerme: boolean;
  etablissementTrackingId?: string;
}
