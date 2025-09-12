import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { LivreurRequest } from '../../models/LivreurRequest';
import { LivreurResponse } from '../../models/LivreurResponse';

@Injectable({
  providedIn: 'root'
})
export class LivreurService {

  private apiUrl = environment.apiUrl;
  private apiUrlLivreur = this.apiUrl + "livreur/";

  constructor(private http: HttpClient) {}

  // Récupérer tous les livreurs
  getLivreurs(): Observable<LivreurResponse[]> {
    return this.http.get<LivreurResponse[]>(this.apiUrlLivreur);
  }

  // Récupérer un livreur par ID
  getLivreurById(trackingId: string): Observable<LivreurResponse> {
    return this.http.get<LivreurResponse>(`${this.apiUrlLivreur}${trackingId}`);
  }

  // Créer un livreur
  createLivreur(livreurRequest: LivreurRequest): Observable<LivreurResponse> {
    return this.http.post<LivreurResponse>(this.apiUrlLivreur, livreurRequest);
  }

  // Mettre à jour un livreur
  updateLivreur(trackingId: string, livreurRequest: LivreurRequest): Observable<LivreurResponse> {
    return this.http.put<LivreurResponse>(`${this.apiUrlLivreur}${trackingId}`, livreurRequest);
  }

  // Supprimer un livreur
  deleteLivreur(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlLivreur}${trackingId}`);
  }

  getLivreurByTrackingId(trackingId: string): Observable<LivreurResponse> {
    return this.http.get<LivreurResponse>(`${this.apiUrlLivreur}getLivreurByUserId/${trackingId}`)
  }
}
