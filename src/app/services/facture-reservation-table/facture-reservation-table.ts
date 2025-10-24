import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { FactureReservationTableRequest } from '../../models/FactureReservationTableRequest';
import { FactureReservationTableResponse } from '../../models/FactureReservationTableResponse';

@Injectable({
  providedIn: 'root'
})
export class FactureReservationTableService {

  private apiUrl = environment.apiUrl;
  private apiUrlFactureReservationTable = this.apiUrl + "factureReservationTable/";

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('userToken');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Récupérer toutes les factures de réservation de table
  getFacturesReservationTable(): Observable<FactureReservationTableResponse[]> {
    return this.http.get<FactureReservationTableResponse[]>(this.apiUrlFactureReservationTable, { headers: this.getHeaders() });
  }

  // Récupérer une facture de réservation de table par ID
  getFactureReservationTableById(trackingId: string): Observable<FactureReservationTableResponse> {
    return this.http.get<FactureReservationTableResponse>(`${this.apiUrlFactureReservationTable}${trackingId}`, { headers: this.getHeaders() });
  }

  // Récupérer les factures par ID de réservation
  getFacturesByReservationId(reservationTrackingId: string): Observable<FactureReservationTableResponse[]> {
    return this.http.get<FactureReservationTableResponse[]>(`${this.apiUrlFactureReservationTable}reservation/${reservationTrackingId}`, { headers: this.getHeaders() });
  }

  // Récupérer les factures par établissement
  getFacturesByEtablissement(etablissementTrackingId: string): Observable<FactureReservationTableResponse[]> {
    return this.http.get<FactureReservationTableResponse[]>(`${this.apiUrlFactureReservationTable}etablissement/${etablissementTrackingId}`, { headers: this.getHeaders() });
  }

  // Créer une facture de réservation de table
  createFactureReservationTable(factureRequest: FactureReservationTableRequest): Observable<FactureReservationTableResponse> {
    return this.http.post<FactureReservationTableResponse>(this.apiUrlFactureReservationTable, factureRequest, { headers: this.getHeaders() });
  }

  // Mettre à jour une facture de réservation de table
  updateFactureReservationTable(trackingId: string, factureRequest: FactureReservationTableRequest): Observable<FactureReservationTableResponse> {
    return this.http.put<FactureReservationTableResponse>(`${this.apiUrlFactureReservationTable}${trackingId}`, factureRequest, { headers: this.getHeaders() });
  }

  // Supprimer une facture de réservation de table
  deleteFactureReservationTable(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlFactureReservationTable}${trackingId}`, { headers: this.getHeaders() });
  }
}
