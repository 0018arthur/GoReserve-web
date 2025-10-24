import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { PolitiqueHotelRequest } from '../../models/PolitiqueHotelRequest';
import { PolitiqueHotelResponse } from '../../models/PolitiqueHotelResponse';

@Injectable({
  providedIn: 'root'
})
export class PolitiqueHotelService {

  private apiUrl = environment.apiUrl;
  private apiUrlPolitiqueHotel = this.apiUrl + "politiqueHotel/";

  constructor(private http: HttpClient) { }

  // Récupérer toutes les politiques d'hôtel
  getPolitiqueHotels(): Observable<PolitiqueHotelResponse[]> {
    return this.http.get<PolitiqueHotelResponse[]>(this.apiUrlPolitiqueHotel);
  }

  // Récupérer les politiques d'un hôtel par établissement
  getPolitiqueHotelsByEtablissement(etablissementTrackingId: string): Observable<PolitiqueHotelResponse[]> {
    return this.http.get<PolitiqueHotelResponse[]>(`${this.apiUrlPolitiqueHotel}etablissement/${etablissementTrackingId}`);
  }

  // Récupérer une politique d'hôtel par ID
  getPolitiqueHotelById(trackingId: string): Observable<PolitiqueHotelResponse> {
    return this.http.get<PolitiqueHotelResponse>(`${this.apiUrlPolitiqueHotel}${trackingId}`);
  }

  // Créer une politique d'hôtel
  createPolitiqueHotel(politiqueHotelRequest: PolitiqueHotelRequest): Observable<PolitiqueHotelResponse> {
    return this.http.post<PolitiqueHotelResponse>(this.apiUrlPolitiqueHotel, politiqueHotelRequest);
  }

  // Mettre à jour une politique d'hôtel
  updatePolitiqueHotel(trackingId: string, politiqueHotelRequest: PolitiqueHotelRequest): Observable<PolitiqueHotelResponse> {
    return this.http.put<PolitiqueHotelResponse>(`${this.apiUrlPolitiqueHotel}${trackingId}`, politiqueHotelRequest);
  }

  // Supprimer une politique d'hôtel
  deletePolitiqueHotel(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlPolitiqueHotel}${trackingId}`);
  }
}
