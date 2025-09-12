import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { CommandeRequest } from '../../models/CommandeRequest';
import { CommandeResponse } from '../../models/CommandeResponse';

@Injectable({
  providedIn: 'root'
})
export class CommandeService {

  private apiUrl = environment.apiUrl;
  private apiUrlCommande = this.apiUrl + "commande/";

  constructor(private http: HttpClient) {}

  getCommandes(): Observable<CommandeResponse[]> {
    return this.http.get<CommandeResponse[]>(this.apiUrlCommande);
  }

  getCommandeById(trackingId: string): Observable<CommandeResponse> {
    return this.http.get<CommandeResponse>(`${this.apiUrlCommande}${trackingId}`);
  }

  createCommande(commandeRequest: CommandeRequest): Observable<CommandeResponse> {
    return this.http.post<CommandeResponse>(this.apiUrlCommande, commandeRequest);
  }

  updateCommande(trackingId: string, commandeRequest: CommandeRequest): Observable<CommandeResponse> {
    return this.http.put<CommandeResponse>(`${this.apiUrlCommande}${trackingId}`, commandeRequest);
  }

  deleteCommande(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlCommande}${trackingId}`);
  }
}
