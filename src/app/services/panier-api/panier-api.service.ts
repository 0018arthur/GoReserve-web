import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { PanierRequest } from '../../models/PanierRequest';
import { PanierResponse } from '../../models/PanierResponse';

@Injectable({
  providedIn: 'root'
})
export class PanierApiService {

  private apiUrl = environment.apiUrl;
  private apiUrlPanier = this.apiUrl + "panier/";

  constructor(private http: HttpClient) {}

  createPanier(panierRequest: PanierRequest): Observable<PanierResponse> {
    return this.http.post<PanierResponse>(this.apiUrlPanier, panierRequest);
  }

  getPanierById(trackingId: string): Observable<PanierResponse> {
    return this.http.get<PanierResponse>(`${this.apiUrlPanier}${trackingId}`);
  }

  updatePanier(trackingId: string, panierRequest: PanierRequest): Observable<PanierResponse> {
    return this.http.put<PanierResponse>(`${this.apiUrlPanier}${trackingId}`, panierRequest);
  }

  deletePanier(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlPanier}${trackingId}`);
  }
}
