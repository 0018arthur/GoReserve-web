import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { ServiceReservationChambreRequest } from '../../models/ServiceReservationChambreRequest';
import { ServiceReservationChambreResponse } from '../../models/ServiceReservationChambreResponse';

@Injectable({
  providedIn: 'root'
})
export class ServiceReservationChambreService {
  private apiUrl = environment.apiUrl;
  private apiUrlServiceReservationChambre = this.apiUrl + 'serviceReservationChambre/';

  constructor(private http: HttpClient) {}

  // Récupérer tous les services réservés de chambres
  getAll(): Observable<ServiceReservationChambreResponse[]> {
    return this.http.get<ServiceReservationChambreResponse[]>(this.apiUrlServiceReservationChambre);
  }

  // Récupérer par trackingId
  getById(trackingId: string): Observable<ServiceReservationChambreResponse> {
    return this.http.get<ServiceReservationChambreResponse>(`${this.apiUrlServiceReservationChambre}${trackingId}`);
  }

  // Récupérer par réservation de chambre
  getByReservation(reservationTrackingId: string): Observable<ServiceReservationChambreResponse[]> {
    return this.http.get<ServiceReservationChambreResponse[]>(`${this.apiUrlServiceReservationChambre}reservation/${reservationTrackingId}`);
  }

  // Créer
  create(request: ServiceReservationChambreRequest): Observable<ServiceReservationChambreResponse> {
    return this.http.post<ServiceReservationChambreResponse>(this.apiUrlServiceReservationChambre, request);
  }

  // Mettre à jour
  update(trackingId: string, request: ServiceReservationChambreRequest): Observable<ServiceReservationChambreResponse> {
    return this.http.put<ServiceReservationChambreResponse>(`${this.apiUrlServiceReservationChambre}${trackingId}`, request);
  }

  // Supprimer
  delete(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlServiceReservationChambre}${trackingId}`);
  }
}


