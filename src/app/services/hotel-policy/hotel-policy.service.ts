import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HotelPolicy, HotelPolicyRequest, HotelPolicyResponse } from '../../models/HotelPolicy';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class HotelPolicyService {
  private baseUrl = `${environment.apiUrl}/hotel-policies`;

  constructor(private http: HttpClient) { }

  // Récupérer toutes les politiques d'un hôtel
  getHotelPolicies(hotelId: string): Observable<HotelPolicyResponse[]> {
    return this.http.get<HotelPolicyResponse[]>(`${this.baseUrl}/hotel/${hotelId}`);
  }

  // Récupérer une politique par ID
  getPolicyById(policyId: number): Observable<HotelPolicyResponse> {
    return this.http.get<HotelPolicyResponse>(`${this.baseUrl}/${policyId}`);
  }

  // Créer une nouvelle politique
  createPolicy(policy: HotelPolicyRequest): Observable<HotelPolicyResponse> {
    return this.http.post<HotelPolicyResponse>(this.baseUrl, policy);
  }

  // Mettre à jour une politique
  updatePolicy(policyId: number, policy: HotelPolicyRequest): Observable<HotelPolicyResponse> {
    return this.http.put<HotelPolicyResponse>(`${this.baseUrl}/${policyId}`, policy);
  }

  // Supprimer une politique
  deletePolicy(policyId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${policyId}`);
  }

  // Activer/Désactiver une politique
  togglePolicyStatus(policyId: number, isActive: boolean): Observable<HotelPolicyResponse> {
    return this.http.patch<HotelPolicyResponse>(`${this.baseUrl}/${policyId}/status`, { isActive });
  }

  // Récupérer les politiques par catégorie
  getPoliciesByCategory(hotelId: string, category: string): Observable<HotelPolicyResponse[]> {
    return this.http.get<HotelPolicyResponse[]>(`${this.baseUrl}/hotel/${hotelId}/category/${category}`);
  }

  // Récupérer les politiques actives
  getActivePolicies(hotelId: string): Observable<HotelPolicyResponse[]> {
    return this.http.get<HotelPolicyResponse[]>(`${this.baseUrl}/hotel/${hotelId}/active`);
  }

  // Récupérer les politiques obligatoires
  getMandatoryPolicies(hotelId: string): Observable<HotelPolicyResponse[]> {
    return this.http.get<HotelPolicyResponse[]>(`${this.baseUrl}/hotel/${hotelId}/mandatory`);
  }
}
