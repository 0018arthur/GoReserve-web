import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { HotelServiceRequest } from '../../models/HotelServiceRequest';
import { HotelServiceResponse } from '../../models/HotelServiceResponse';

@Injectable({
  providedIn: 'root'
})
export class HotelServiceService {
  private apiUrl = environment.apiUrl;
  private apiUrlHotelService = this.apiUrl + "hotelService/";

  constructor(private http: HttpClient) {}

  // Récupérer tous les services hôtel
  getHotelServices(): Observable<HotelServiceResponse[]> {
    return this.http.get<HotelServiceResponse[]>(this.apiUrlHotelService);
  }

  // Récupérer les services d'un hôtel par établissement
  getHotelServicesByEtablissement(etablissementTrackingId: string): Observable<HotelServiceResponse[]> {
    return this.http.get<HotelServiceResponse[]>(`${this.apiUrlHotelService}etablissement/${etablissementTrackingId}`);
  }

  // Récupérer un service hôtel par ID
  getHotelServiceById(trackingId: string): Observable<HotelServiceResponse> {
    return this.http.get<HotelServiceResponse>(`${this.apiUrlHotelService}${trackingId}`);
  }

  // Créer un service hôtel
  createHotelService(hotelServiceRequest: HotelServiceRequest): Observable<HotelServiceResponse> {
    return this.http.post<HotelServiceResponse>(this.apiUrlHotelService, hotelServiceRequest);
  }

  // Mettre à jour un service hôtel
  updateHotelService(trackingId: string, hotelServiceRequest: HotelServiceRequest): Observable<HotelServiceResponse> {
    return this.http.put<HotelServiceResponse>(`${this.apiUrlHotelService}${trackingId}`, hotelServiceRequest);
  }

  // Supprimer un service hôtel
  deleteHotelService(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlHotelService}${trackingId}`);
  }
}
