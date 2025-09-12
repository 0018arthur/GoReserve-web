import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HotelService, HotelServiceRequest, HotelServiceResponse } from '../../models/HotelService';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class HotelServiceService {
  private baseUrl = `${environment.apiUrl}/hotel-services`;

  constructor(private http: HttpClient) { }

  // Récupérer tous les services d'un hôtel
  getHotelServices(hotelId: number): Observable<HotelServiceResponse[]> {
    return this.http.get<HotelServiceResponse[]>(`${this.baseUrl}/hotel/${hotelId}`);
  }

  // Récupérer un service par ID
  getServiceById(serviceId: number): Observable<HotelServiceResponse> {
    return this.http.get<HotelServiceResponse>(`${this.baseUrl}/${serviceId}`);
  }

  // Créer un nouveau service
  createService(service: HotelServiceRequest): Observable<HotelServiceResponse> {
    return this.http.post<HotelServiceResponse>(this.baseUrl, service);
  }

  // Mettre à jour un service
  updateService(serviceId: number, service: HotelServiceRequest): Observable<HotelServiceResponse> {
    return this.http.put<HotelServiceResponse>(`${this.baseUrl}/${serviceId}`, service);
  }

  // Supprimer un service
  deleteService(serviceId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${serviceId}`);
  }

  // Mettre à jour le statut d'un service
  updateServiceStatus(serviceId: number, status: string): Observable<HotelServiceResponse> {
    return this.http.patch<HotelServiceResponse>(`${this.baseUrl}/${serviceId}/status`, { status });
  }

  // Récupérer les services par catégorie
  getServicesByCategory(hotelId: number, category: string): Observable<HotelServiceResponse[]> {
    return this.http.get<HotelServiceResponse[]>(`${this.baseUrl}/hotel/${hotelId}/category/${category}`);
  }

  // Récupérer les services actifs
  getActiveServices(hotelId: number): Observable<HotelServiceResponse[]> {
    return this.http.get<HotelServiceResponse[]>(`${this.baseUrl}/hotel/${hotelId}/active`);
  }
}
