import { Component, OnInit } from '@angular/core';
import { EtablissementResponse } from '../../models/EtablissementResponse';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { ChambreService } from '../../services/chambre/chambre';
import { ChambreResponse } from '../../models/ChambreResponse';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-liste-hotel',
  standalone: false,
  templateUrl: './liste-hotel.html',
  styleUrl: './liste-hotel.css'
})
export class ListeHotel implements OnInit {
  isLoading: boolean = true;
  hotels: EtablissementResponse[] = [];
  minPriceByHotel = new Map<string, number>();
  protected baseUrl = environment.baseUrl;

  constructor(
    private etablissementService: EtablissementService,
    private chambreService: ChambreService,
  ) {}

  ngOnInit(): void {
    this.loadHotels();
  }

  loadHotels(): void {
    this.isLoading = true;
    this.etablissementService.getEtablissements().subscribe({
      next: (etabs) => {
        this.hotels = (etabs || []).filter(e => e.type === 'HOTEL');
        this.loadChambresAndComputeMin();
      },
      error: () => {
        this.hotels = [];
        this.isLoading = false;
      }
    });
  }

  loadChambresAndComputeMin(): void {
    this.chambreService.getChambres().subscribe({
      next: (rooms: ChambreResponse[]) => {
        this.minPriceByHotel.clear();
        for (const room of rooms || []) {
          const etabId = room.etablissementTrackingId;
          if (!etabId) continue;
          const current = this.minPriceByHotel.get(etabId);
          if (current === undefined || room.prixParNuit < current) {
            this.minPriceByHotel.set(etabId, room.prixParNuit);
          }
        }
        this.isLoading = false;
      },
      error: () => {
        this.minPriceByHotel.clear();
        this.isLoading = false;
      }
    });
  }

  getHotelFirstImage(hotel: EtablissementResponse): string {
    return hotel.imagesEtablissement && hotel.imagesEtablissement.length > 0
      ? this.baseUrl + hotel.imagesEtablissement[0]
      : 'assets/images/category/hotel/4by3/01.jpg';
  }

  getMinPrice(trackingId: string): number | null {
    const price = this.minPriceByHotel.get(trackingId);
    return price !== undefined ? price : null;
  }

  trackByHotelIndex(index: number, hotel: EtablissementResponse): string | number {
    return hotel?.trackingId ?? index;
  }
}
