import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { PanierItem } from '../../models/panierItem';
import { PanierRequest } from '../../models/PanierRequest';
import { PanierResponse } from '../../models/PanierResponse';
import { PanierApiService } from '../panier-api/panier-api.service';

@Injectable({
  providedIn: 'root'
})
export class PanierService {
  private panierItems: PanierItem[] = [];
  private panierTotalArticle = new BehaviorSubject<number>(0);
  private panierTotalLivraison = new BehaviorSubject<number>(0);
  private commandeTotal = new BehaviorSubject<number>(0);
  private panierItemsSubject = new BehaviorSubject<PanierItem[]>([]);
  private userEmail: string = 'anonymous';
  private currentUserTrackingId: string = '';

  constructor(private panierApiService: PanierApiService) {
    this.loadPanier();
  }


  setUserId(userEmail: string) {
    this.userEmail = userEmail;
    this.loadPanier();
  }

  setUserTrackingId(trackingId: string) {
    this.currentUserTrackingId = trackingId;
  }

  
  private getStorageKey(): string {
    return `cart_${this.userEmail}`;
  }

  private savePanier() {
    localStorage.setItem(this.getStorageKey(), JSON.stringify(this.panierItems));
    this.updateTotal();
  }

  private loadPanier() {
    const storedPanier = localStorage.getItem(this.getStorageKey());
    if (storedPanier) {
      let items = JSON.parse(storedPanier);
      
      // Migration: convertir trackingIdProduit en trackingIdMenu
      items = items.map((item: any) => {
        if (item.trackingIdProduit && !item.trackingIdMenu) {
          return {
            ...item,
            trackingIdMenu: item.trackingIdProduit,
            trackingIdProduit: undefined
          };
        }
        return item;
      });
      
      this.panierItems = items;
      this.panierItemsSubject.next(this.panierItems);
      this.updateTotal();
    }
  }

  private updateTotal() {
    const totalArticle = this.panierItems.reduce((sum, item) => sum + item.prix * item.quantite, 0);
    // Les frais de livraison seront calculés en fonction de la distance lors de la commande
    const totalLivraison = 0;
    const total =  totalArticle + totalLivraison;
    this.panierTotalArticle.next(totalArticle);
    this.panierTotalLivraison.next(totalLivraison);
    this.commandeTotal.next(total);
  }

  // Méthode pour mettre à jour les frais de livraison après calcul de distance
  setFraisLivraison(frais: number) {
    const totalArticle = this.panierTotalArticle.getValue();
    this.panierTotalLivraison.next(frais);
    this.commandeTotal.next(totalArticle + frais);
  }

  getPanierItems() {
    return this.panierItemsSubject.asObservable();
  }

  getPanierTotal() {
    return this.panierTotalArticle.asObservable();
  }

  getTotalLivraison(){
    return this.panierTotalLivraison.asObservable();
  }

  getTotalCommande(){
    return this.commandeTotal.asObservable();
  }

  addToPanier(item: PanierItem) {
    const existingItem = this.panierItems.find(p => p.trackingIdMenu === item.trackingIdMenu);
    if (existingItem) {
      existingItem.quantite += 1;
    } else {
      this.panierItems.push(item);
    }
    this.panierItemsSubject.next(this.panierItems);
    this.savePanier();
    this.loadPanier();
  }

  reduceToPanier(item: PanierItem) {
    const existingItem = this.panierItems.find(p => p.trackingIdMenu === item.trackingIdMenu);
    if (existingItem && existingItem.quantite > 1) {
      existingItem.quantite -= 1;
    }
    this.panierItemsSubject.next(this.panierItems);
    this.savePanier();
  }

  removeFromCart(trackingIdMenu: string) {
    this.panierItems = this.panierItems.filter(item => item.trackingIdMenu !== trackingIdMenu);
    this.panierItemsSubject.next(this.panierItems);
    this.savePanier();
  }

  clearCart() {
    this.panierItems = [];
    this.panierItemsSubject.next(this.panierItems);
    this.panierTotalArticle.next(0);
    localStorage.removeItem(this.getStorageKey());
  }

  // Enregistrer le panier sur le backend
  enregistrerPanier(): Observable<PanierResponse> {
    if (this.panierItems.length === 0) {
      throw new Error('Le panier est vide');
    }

    if (!this.currentUserTrackingId) {
      throw new Error('Utilisateur non identifié');
    }

    const totalArticles = this.panierItems.reduce((sum, item) => sum + (item.prix * item.quantite), 0);
    const fraisLivraison = this.panierTotalLivraison.getValue();
    const montantTotal = totalArticles + fraisLivraison;

    // Nettoyer les items pour n'envoyer que les champs attendus par le backend
    const cleanedItems = this.panierItems.map(item => ({
      trackingIdMenu: item.trackingIdMenu,
      nom: item.nom,
      prix: item.prix,
      quantite: item.quantite,
      imageURL: item.imageURL
    }));

    console.log('Items nettoyés pour le backend:', cleanedItems);

    const panierRequest: PanierRequest = {
      montantTotal: montantTotal,
      utilisateurTrackingId: this.currentUserTrackingId,
      items: cleanedItems as any
    };

    console.log('PanierService: Enregistrement du panier sur le backend', panierRequest);
    
    return this.panierApiService.createPanier(panierRequest);
  }
}
