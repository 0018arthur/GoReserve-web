import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { TableRestaurantRequest } from '../../models/TableRestaurantRequest';
import { TableRestaurantResponse } from '../../models/TableRestaurantResponse';

@Injectable({
  providedIn: 'root'
})
export class TableRestaurantService {

  private apiUrl = environment.apiUrl;
  private apiUrlTableRestaurant = this.apiUrl + "tableRestaurant/";

  constructor(private http: HttpClient) {}

  getTables(): Observable<TableRestaurantResponse[]> {
    return this.http.get<TableRestaurantResponse[]>(this.apiUrlTableRestaurant);
  }

  getTableById(trackingId: string): Observable<TableRestaurantResponse> {
    return this.http.get<TableRestaurantResponse>(`${this.apiUrlTableRestaurant}${trackingId}`);
  }

  createTable(tableRequest: TableRestaurantRequest): Observable<TableRestaurantResponse> {
    return this.http.post<TableRestaurantResponse>(this.apiUrlTableRestaurant, tableRequest);
  }

  updateTable(trackingId: string, tableRequest: TableRestaurantRequest): Observable<TableRestaurantResponse> {
    return this.http.put<TableRestaurantResponse>(`${this.apiUrlTableRestaurant}${trackingId}`, tableRequest);
  }

  deleteTable(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlTableRestaurant}${trackingId}`);
  }
}
