import { Component, OnInit } from '@angular/core';
import { EtablissementResponse } from '../../models/EtablissementResponse';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { MenuService } from '../../services/menu/menu';
import { MenuResponse } from '../../models/MenuResponse';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-liste-restaurant',
  standalone: false,
  templateUrl: './liste-restaurant.html',
  styleUrl: './liste-restaurant.css'
})
export class ListeRestaurant implements OnInit {
  isLoading: boolean = true;
  restaurants: EtablissementResponse[] = [];
  minPriceByRestaurant = new Map<string, number>();
  protected baseUrl = environment.baseUrl;

  constructor(
    private etablissementService: EtablissementService,
    private menuService: MenuService,
  ) {}

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.isLoading = true;
    this.etablissementService.getEtablissements().subscribe({
      next: (etabs) => {
        this.restaurants = (etabs || []).filter(e => e.type === 'RESTAURANT');
        this.loadMenusAndComputeMin();
      },
      error: () => {
        this.restaurants = [];
        this.isLoading = false;
      }
    });
  }

  loadMenusAndComputeMin(): void {
    this.menuService.getMenus().subscribe({
      next: (menus: MenuResponse[]) => {
        this.minPriceByRestaurant.clear();
        for (const menu of menus || []) {
          const etabId = menu.etablissementTrackingId;
          if (!etabId) continue;
          const current = this.minPriceByRestaurant.get(etabId);
          if (current === undefined || menu.prix < current) {
            this.minPriceByRestaurant.set(etabId, menu.prix);
          }
        }
        this.isLoading = false;
      },
      error: () => {
        this.minPriceByRestaurant.clear();
        this.isLoading = false;
      }
    });
  }

  getRestaurantFirstImage(restaurant: EtablissementResponse): string {
    return restaurant.imagesEtablissement && restaurant.imagesEtablissement.length > 0
      ? this.baseUrl + restaurant.imagesEtablissement[0]
      : 'assets/images/category/restaurant/4by3/01.jpg';
  }

  getMinPrice(trackingId: string): number | null {
    const price = this.minPriceByRestaurant.get(trackingId);
    return price !== undefined ? price : null;
  }

  trackByRestaurantIndex(index: number, restaurant: EtablissementResponse): string | number {
    return restaurant?.trackingId ?? index;
  }
}
