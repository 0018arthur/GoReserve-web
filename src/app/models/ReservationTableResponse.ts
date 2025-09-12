import { TableRestaurantResponse } from './TableRestaurantResponse';

export interface ReservationTableResponse {
  trackingId: string;
  date: string;
  heure: string; 
  statut: string;
  nomClient: string;
  prenomClient: string;
  tablesRestaurant: TableRestaurantResponse[]; 
  nombreDePersonnes: number;
}