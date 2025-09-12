import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { EtablissementRequest } from '../../models/EtablissementRequest';
import { EtablissementResponse } from '../../models/EtablissementResponse';

@Injectable({
  providedIn: 'root'
})
export class EtablissementService {

  private apiUrl = environment.apiUrl;
  private apiUrlEtablissement = this.apiUrl + "etablissement/"; 

  constructor(private http: HttpClient) {}

  getEtablissements(): Observable<EtablissementResponse[]> {
    return this.http.get<EtablissementResponse[]>(this.apiUrlEtablissement);
  }

  getEtablissementById(trackingId: string): Observable<EtablissementResponse> {
    return this.http.get<EtablissementResponse>(`${this.apiUrlEtablissement}${trackingId}`);
  }

  createEtablissement(etablissementRequest: EtablissementRequest): Observable<EtablissementResponse> {
    return this.http.post<EtablissementResponse>(this.apiUrlEtablissement, etablissementRequest);
  }

  updateEtablissement(trackingId: string, etablissementRequest: EtablissementRequest): Observable<EtablissementResponse> {
    return this.http.put<EtablissementResponse>(`${this.apiUrlEtablissement}${trackingId}`, etablissementRequest);
  }

  deleteEtablissement(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlEtablissement}${trackingId}`);
  }

  uploadImageEtablissement(etablissementTrackingId: string, formData: FormData): Observable<string[]> {
    return this.http.post<string[]>(`${this.apiUrl}UploadImageEtablissement/upload-multiple/${etablissementTrackingId}`, formData);
  }

  uploadDocumentLicenceExploitation(etablissementTrackingId: string, formData: FormData): Observable<string[]> {
    return this.http.post<string[]>(`${this.apiUrl}UploadDocumentLicenceExploitation/upload-multiple/${etablissementTrackingId}`, formData);
  }

  getEtablissementByGerantTrackingId(gerantTrackingId: string): Observable<EtablissementResponse[]> {
    return this.http.get<EtablissementResponse[]>(`${this.apiUrlEtablissement}gerant/${gerantTrackingId}`);
  }
}
