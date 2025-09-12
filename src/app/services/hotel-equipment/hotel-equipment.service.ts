import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HotelEquipment, HotelEquipmentRequest, HotelEquipmentResponse } from '../../models/HotelEquipment';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class HotelEquipmentService {
  private baseUrl = `${environment.apiUrl}/hotel-equipments`;

  constructor(private http: HttpClient) { }

  // Récupérer tous les équipements d'un hôtel
  getHotelEquipments(hotelId: string): Observable<HotelEquipmentResponse[]> {
    return this.http.get<HotelEquipmentResponse[]>(`${this.baseUrl}/hotel/${hotelId}`);
  }

  // Récupérer un équipement par ID
  getEquipmentById(equipmentId: number): Observable<HotelEquipmentResponse> {
    return this.http.get<HotelEquipmentResponse>(`${this.baseUrl}/${equipmentId}`);
  }

  // Créer un nouvel équipement
  createEquipment(equipment: HotelEquipmentRequest): Observable<HotelEquipmentResponse> {
    return this.http.post<HotelEquipmentResponse>(this.baseUrl, equipment);
  }

  // Mettre à jour un équipement
  updateEquipment(equipmentId: number, equipment: HotelEquipmentRequest): Observable<HotelEquipmentResponse> {
    return this.http.put<HotelEquipmentResponse>(`${this.baseUrl}/${equipmentId}`, equipment);
  }

  // Supprimer un équipement
  deleteEquipment(equipmentId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${equipmentId}`);
  }

  // Mettre à jour le statut d'un équipement
  updateEquipmentStatus(equipmentId: number, status: string): Observable<HotelEquipmentResponse> {
    return this.http.patch<HotelEquipmentResponse>(`${this.baseUrl}/${equipmentId}/status`, { status });
  }

  // Récupérer les équipements par catégorie
  getEquipmentsByCategory(hotelId: string, category: string): Observable<HotelEquipmentResponse[]> {
    return this.http.get<HotelEquipmentResponse[]>(`${this.baseUrl}/hotel/${hotelId}/category/${category}`);
  }

  // Récupérer les équipements actifs
  getActiveEquipments(hotelId: string): Observable<HotelEquipmentResponse[]> {
    return this.http.get<HotelEquipmentResponse[]>(`${this.baseUrl}/hotel/${hotelId}/active`);
  }

  // Récupérer les équipements nécessitant une maintenance
  getEquipmentsNeedingMaintenance(hotelId: string): Observable<HotelEquipmentResponse[]> {
    return this.http.get<HotelEquipmentResponse[]>(`${this.baseUrl}/hotel/${hotelId}/maintenance`);
  }
}
