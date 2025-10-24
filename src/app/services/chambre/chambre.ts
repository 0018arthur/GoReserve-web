import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { ChambreRequest } from '../../models/ChambreRequest';
import { ChambreResponse } from '../../models/ChambreResponse';

@Injectable({
  providedIn: 'root'
})
export class ChambreService {

  private apiUrl = environment.apiUrl;
  private apiUrlChambre = this.apiUrl + "chambre/";

  constructor(private http: HttpClient) {}

  getChambres(): Observable<ChambreResponse[]> {
    return this.http.get<ChambreResponse[]>(this.apiUrlChambre);
  }

  getChambreById(trackingId: string): Observable<ChambreResponse> {
    return this.http.get<ChambreResponse>(`${this.apiUrlChambre}${trackingId}`);
  }

  createChambre(chambreRequest: ChambreRequest): Observable<ChambreResponse> {
    return this.http.post<ChambreResponse>(this.apiUrlChambre, chambreRequest);
  }

  updateChambre(trackingId: string, chambreRequest: ChambreRequest): Observable<ChambreResponse> {
    return this.http.put<ChambreResponse>(`${this.apiUrlChambre}${trackingId}`, chambreRequest);
  }

  deleteChambre(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlChambre}${trackingId}`);
  }

  uploadImageChambre(etablissementTrackingId: string, formData: FormData): Observable<string[]> {
    return this.http.post<string[]>(`${this.apiUrl}UploadImageChambre/upload-multiple/${etablissementTrackingId}`, formData);
  }
}
