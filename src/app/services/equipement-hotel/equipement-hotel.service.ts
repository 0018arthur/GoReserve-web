import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { EquipementHotelRequest } from '../../models/EquipementHotelRequest';
import { EquipementHotelResponse } from '../../models/EquipementHotelResponse';

@Injectable({
  providedIn: 'root'
})
export class EquipementHotelService {
  private baseUrl = environment.apiUrl + "equipementHotel/";

  constructor(private http: HttpClient) { }

  /**
   * Récupérer tous les équipements d'un établissement
   */
  getEquipementHotelsByEtablissement(etablissementTrackingId: string): Observable<EquipementHotelResponse[]> {
    return this.http.get<EquipementHotelResponse[]>(`${this.baseUrl}etablissement/${etablissementTrackingId}`);
  }

  /**
   * Récupérer un équipement par son ID
   */
  getEquipementHotelById(equipementId: string): Observable<EquipementHotelResponse> {
    return this.http.get<EquipementHotelResponse>(`${this.baseUrl}${equipementId}`);
  }

  /**
   * Créer un nouvel équipement
   */
  createEquipementHotel(equipementRequest: EquipementHotelRequest): Observable<EquipementHotelResponse> {
    return this.http.post<EquipementHotelResponse>(this.baseUrl, equipementRequest);
  }

  /**
   * Mettre à jour un équipement
   */
  updateEquipementHotel(equipementId: string, equipementRequest: EquipementHotelRequest): Observable<EquipementHotelResponse> {
    return this.http.put<EquipementHotelResponse>(`${this.baseUrl}${equipementId}`, equipementRequest);
  }

  /**
   * Supprimer un équipement
   */
  deleteEquipementHotel(equipementId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${equipementId}`);
  }
}
