import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { MenuRequest } from '../../models/MenuRequest';
import { MenuResponse } from '../../models/MenuResponse';

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  private apiUrl = environment.apiUrl;
  private apiUrlMenu = this.apiUrl + "menu/";

  constructor(private http: HttpClient) {}

  // Récupérer tous les menus
  getMenus(): Observable<MenuResponse[]> {
    return this.http.get<MenuResponse[]>(this.apiUrlMenu);
  }

  // Récupérer un menu par ID
  getMenuById(trackingId: string): Observable<MenuResponse> {
    return this.http.get<MenuResponse>(`${this.apiUrlMenu}${trackingId}`);
  }

  // Créer un menu
  createMenu(menuRequest: MenuRequest): Observable<MenuResponse> {
    return this.http.post<MenuResponse>(this.apiUrlMenu, menuRequest);
  }

  // Mettre à jour un menu
  updateMenu(trackingId: string, menuRequest: MenuRequest): Observable<MenuResponse> {
    return this.http.put<MenuResponse>(`${this.apiUrlMenu}${trackingId}`, menuRequest);
  }

  // Supprimer un menu
  deleteMenu(trackingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlMenu}${trackingId}`);
  }

  uploadImageMenu(etablissementTrackingId: string, formData: FormData): Observable<string[]> {
    return this.http.post<string[]>(`${this.apiUrl}UploadImageMenu/upload-multiple/${etablissementTrackingId}`, formData);
  }
}
