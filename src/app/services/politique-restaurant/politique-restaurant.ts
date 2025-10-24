import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { PolitiqueRestaurantRequest } from '../../models/PolitiqueRestaurantRequest';
import { PolitiqueRestaurantResponse } from '../../models/PolitiqueRestaurantResponse';

@Injectable({
  providedIn: 'root'
})
export class PolitiqueRestaurantService {

  private apiUrl = environment.apiUrl;
  private apiUrlPolitiqueRestaurant = this.apiUrl + "politiqueRestaurant/";

  constructor(private http: HttpClient) {}

  // Récupérer toutes les politiques de restaurant
  getPolitiqueRestaurants(): Observable<PolitiqueRestaurantResponse[]> {
    return this.http.get<PolitiqueRestaurantResponse[]>(this.apiUrlPolitiqueRestaurant);
  }

  // Récupérer les politiques d'un restaurant par établissement
  getPolitiqueRestaurantsByEtablissement(etablissementTrackingId: string): Observable<PolitiqueRestaurantResponse[]> {
    return this.http.get<PolitiqueRestaurantResponse[]>(`${this.apiUrlPolitiqueRestaurant}etablissement/${etablissementTrackingId}`);
  }

  // Récupérer une politique de restaurant par ID
  getPolitiqueRestaurantById(trackingId: string): Observable<PolitiqueRestaurantResponse> {
    return this.http.get<PolitiqueRestaurantResponse>(`${this.apiUrlPolitiqueRestaurant}${trackingId}`);
  }

  // Créer une politique de restaurant
  createPolitiqueRestaurant(politiqueRestaurantRequest: PolitiqueRestaurantRequest): Observable<PolitiqueRestaurantResponse> {
    return this.http.post<PolitiqueRestaurantResponse>(this.apiUrlPolitiqueRestaurant, politiqueRestaurantRequest);
  }

  // Mettre à jour une politique de restaurant
  updatePolitiqueRestaurant(trackingId: string, politiqueRestaurantRequest: PolitiqueRestaurantRequest): Observable<PolitiqueRestaurantResponse> {
    return this.http.put<PolitiqueRestaurantResponse>(`${this.apiUrlPolitiqueRestaurant}${trackingId}`, politiqueRestaurantRequest);
  }

  // Supprimer une politique de restaurant
  deletePolitiqueRestaurant(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlPolitiqueRestaurant}${trackingId}`);
  }
}
