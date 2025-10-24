import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { HeuresTravailRequest } from '../../models/HeuresTravailRequest';
import { HeuresTravailResponse } from '../../models/HeuresTravailResponse';

@Injectable({
  providedIn: 'root'
})
export class HeuresTravailService {

  private apiUrl = environment.apiUrl;
  private apiUrlHeuresTravail = this.apiUrl + "heuresTravail/";

  constructor(private http: HttpClient) {}

  // Récupérer toutes les heures de travail
  getHeuresTravail(): Observable<HeuresTravailResponse[]> {
    return this.http.get<HeuresTravailResponse[]>(this.apiUrlHeuresTravail);
  }

  // Récupérer les heures de travail par établissement
  getHeuresTravailByEtablissement(etablissementTrackingId: string): Observable<HeuresTravailResponse[]> {
    return this.http.get<HeuresTravailResponse[]>(`${this.apiUrlHeuresTravail}etablissement/${etablissementTrackingId}`);
  }

  // Récupérer des heures de travail par ID
  getHeuresTravailById(trackingId: string): Observable<HeuresTravailResponse> {
    return this.http.get<HeuresTravailResponse>(`${this.apiUrlHeuresTravail}${trackingId}`);
  }

  // Créer des heures de travail
  createHeuresTravail(heuresTravailRequest: HeuresTravailRequest): Observable<HeuresTravailResponse> {
    return this.http.post<HeuresTravailResponse>(this.apiUrlHeuresTravail, heuresTravailRequest);
  }

  // Mettre à jour des heures de travail
  updateHeuresTravail(trackingId: string, heuresTravailRequest: HeuresTravailRequest): Observable<HeuresTravailResponse> {
    return this.http.put<HeuresTravailResponse>(`${this.apiUrlHeuresTravail}${trackingId}`, heuresTravailRequest);
  }

  // Supprimer des heures de travail
  deleteHeuresTravail(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlHeuresTravail}${trackingId}`);
  }
}
