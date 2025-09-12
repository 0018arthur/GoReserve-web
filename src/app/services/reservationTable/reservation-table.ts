import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { ReservationTableRequest } from '../../models/ReservationTableRequest';
import { ReservationTableResponse } from '../../models/ReservationTableResponse';

@Injectable({
  providedIn: 'root'
})
export class ReservationTableService {

  private apiUrl = environment.apiUrl;
  private apiUrlReservationTable = this.apiUrl + "reservationTable/";

  constructor(private http: HttpClient) {}

  getReservations(): Observable<ReservationTableResponse[]> {
    return this.http.get<ReservationTableResponse[]>(this.apiUrlReservationTable);
  }

  getReservationById(trackingId: string): Observable<ReservationTableResponse> {
    return this.http.get<ReservationTableResponse>(`${this.apiUrlReservationTable}${trackingId}`);
  }

  createReservation(reservationRequest: ReservationTableRequest): Observable<ReservationTableResponse> {
    return this.http.post<ReservationTableResponse>(this.apiUrlReservationTable, reservationRequest);
  }

  updateReservation(trackingId: string, reservationRequest: ReservationTableRequest): Observable<ReservationTableResponse> {
    return this.http.put<ReservationTableResponse>(`${this.apiUrlReservationTable}${trackingId}`, reservationRequest);
  }

  deleteReservation(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlReservationTable}${trackingId}`);
  }
}
