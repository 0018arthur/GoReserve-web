import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { RestaurantServiceRequest } from '../../models/RestaurantServiceRequest';
import { RestaurantServiceResponse } from '../../models/RestaurantServiceResponse';

@Injectable({
  providedIn: 'root'
})
export class RestaurantServiceService {

  private apiUrl = environment.apiUrl;
  private apiUrlRestaurantService = this.apiUrl + "restaurantService/";

  constructor(private http: HttpClient) {}

  // Récupérer tous les services de restaurant
  getRestaurantServices(): Observable<RestaurantServiceResponse[]> {
    return this.http.get<RestaurantServiceResponse[]>(this.apiUrlRestaurantService);
  }

  // Récupérer les services d'un restaurant par établissement
  getRestaurantServicesByEtablissement(etablissementTrackingId: string): Observable<RestaurantServiceResponse[]> {
    return this.http.get<RestaurantServiceResponse[]>(`${this.apiUrlRestaurantService}etablissement/${etablissementTrackingId}`);
  }

  // Récupérer un service de restaurant par ID
  getRestaurantServiceById(trackingId: string): Observable<RestaurantServiceResponse> {
    return this.http.get<RestaurantServiceResponse>(`${this.apiUrlRestaurantService}${trackingId}`);
  }

  // Créer un service de restaurant
  createRestaurantService(restaurantServiceRequest: RestaurantServiceRequest): Observable<RestaurantServiceResponse> {
    return this.http.post<RestaurantServiceResponse>(this.apiUrlRestaurantService, restaurantServiceRequest);
  }

  // Mettre à jour un service de restaurant
  updateRestaurantService(trackingId: string, restaurantServiceRequest: RestaurantServiceRequest): Observable<RestaurantServiceResponse> {
    return this.http.put<RestaurantServiceResponse>(`${this.apiUrlRestaurantService}${trackingId}`, restaurantServiceRequest);
  }

  // Supprimer un service de restaurant
  deleteRestaurantService(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlRestaurantService}${trackingId}`);
  }
}
