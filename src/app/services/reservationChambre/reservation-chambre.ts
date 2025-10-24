import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { ReservationChambreRequest } from '../../models/ReservationChambreRequest';
import { ReservationChambreResponse } from '../../models/ReservationChambreResponse';

@Injectable({
  providedIn: 'root'
})
export class ReservationChambreService {

  private apiUrl = environment.apiUrl;
  private apiUrlReservationChambre = this.apiUrl + "reservationChambre/";

  constructor(private http: HttpClient) {}

  getReservations(): Observable<ReservationChambreResponse[]> {
    return this.http.get<ReservationChambreResponse[]>(this.apiUrlReservationChambre);
  }

  getReservationById(trackingId: string): Observable<ReservationChambreResponse> {
    return this.http.get<ReservationChambreResponse>(`${this.apiUrlReservationChambre}${trackingId}`);
  }

  getReservationsByGerant(gerantId: string): Observable<ReservationChambreResponse[]> {
    return this.http.get<ReservationChambreResponse[]>(`${this.apiUrlReservationChambre}gerant/${gerantId}`);
  }  

  createReservation(reservationRequest: ReservationChambreRequest): Observable<ReservationChambreResponse> {
    return this.http.post<ReservationChambreResponse>(this.apiUrlReservationChambre, reservationRequest);
  }

  updateReservation(trackingId: string, reservationRequest: ReservationChambreRequest): Observable<ReservationChambreResponse> {
    return this.http.put<ReservationChambreResponse>(`${this.apiUrlReservationChambre}${trackingId}`, reservationRequest);
  }

  deleteReservation(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlReservationChambre}${trackingId}`);
  }
}
