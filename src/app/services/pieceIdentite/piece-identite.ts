import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { PieceIdentiteRequest } from '../../models/PieceIdentiteRequest';
import { PieceIdentiteResponse } from '../../models/PieceIdentiteResponse';



@Injectable({
  providedIn: 'root'
})
export class PieceIdentiteService {

  private apiUrl = environment.apiUrl
  private apiUrlPieceIdentite = this.apiUrl + "pieceIdentite/"
  constructor(private http: HttpClient) { }

  getPieceIdentites(): Observable<PieceIdentiteResponse[]>{
    return this.http.get<PieceIdentiteResponse[]>(this.apiUrlPieceIdentite);
  }

  getPieceIdentiteById(trackingId : string): Observable<PieceIdentiteResponse>{
    return this.http.get<PieceIdentiteResponse>(`${this.apiUrlPieceIdentite}${trackingId}`);
  }

  createPieceIdentite(pieceIdentiteRequest: PieceIdentiteRequest): Observable<PieceIdentiteResponse>{
    return this.http.post<PieceIdentiteResponse>(this.apiUrlPieceIdentite, pieceIdentiteRequest)
  }

  updatePieceIdentite(trackingId: string, pieceIdentiteRequest: PieceIdentiteRequest): Observable<PieceIdentiteResponse>{
    return this.http.put<PieceIdentiteResponse>(`${this.apiUrlPieceIdentite}${trackingId}`, pieceIdentiteRequest)
  }

  deletePieceIdentite(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlPieceIdentite}delete/${trackingId}`);
  }  

  uploadImagePieceIdentite(pieceIdentiteTrackingId: string, formData: FormData): Observable<string[]> {
    return this.http.post<string[]>(`${this.apiUrl}UploadImagePieceIdentite/upload-multiple/${pieceIdentiteTrackingId}`, formData);
  }

  getPieceIdentiteByUser(trackingIdUser : string): Observable<PieceIdentiteResponse>{
    return this.http.get<PieceIdentiteResponse>(`${this.apiUrlPieceIdentite}utilisateur/${trackingIdUser}`);
  }
  
}
