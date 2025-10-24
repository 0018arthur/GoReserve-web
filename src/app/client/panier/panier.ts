import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PanierService } from '../../services/panier/panier.service';
import { PanierItem } from '../../models/panierItem';
import { AuthService } from '../../services/auth/auth';
import { Utilisateur } from '../../models/Utilisateur';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-panier',
  standalone: false,
  templateUrl: './panier.html',
  styleUrl: './panier.css'
})
export class Panier implements OnInit {
  panierItems: PanierItem[] = [];
  totalArticles = 0;
  totalLivraison = 0;
  totalCommande = 0;
  currentUser: Utilisateur | null = null;

  constructor(
    private panierService: PanierService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Charger l'utilisateur connecté
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.panierService.setUserId(user.email);
      }
    });

    // S'abonner aux items du panier
    this.panierService.getPanierItems().subscribe(items => {
      this.panierItems = items;
    });

    // S'abonner au total des articles
    this.panierService.getPanierTotal().subscribe(total => {
      this.totalArticles = total;
    });

    // S'abonner au total de livraison
    this.panierService.getTotalLivraison().subscribe(total => {
      this.totalLivraison = total;
    });

    // S'abonner au total de la commande
    this.panierService.getTotalCommande().subscribe(total => {
      this.totalCommande = total;
    });
  }

  augmenterQuantite(item: PanierItem): void {
    this.panierService.addToPanier(item);
  }

  diminuerQuantite(item: PanierItem): void {
    if (item.quantite > 1) {
      this.panierService.reduceToPanier(item);
    } else {
      // Si la quantité est 1, demander confirmation avant de supprimer
      Swal.fire({
        title: 'Supprimer cet article ?',
        text: `Voulez-vous vraiment retirer "${item.nom}" de votre panier ?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler',
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d'
      }).then((result) => {
        if (result.isConfirmed) {
          this.supprimerArticle(item.trackingIdMenu);
        }
      });
    }
  }

  supprimerArticle(trackingIdMenu: string): void {
    this.panierService.removeFromCart(trackingIdMenu);
    
    Swal.fire({
      title: 'Article supprimé',
      text: 'L\'article a été retiré de votre panier.',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
  }

  viderPanier(): void {
    if (this.panierItems.length === 0) {
      return;
    }

    Swal.fire({
      title: 'Vider le panier ?',
      text: 'Êtes-vous sûr de vouloir supprimer tous les articles de votre panier ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, vider le panier',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d'
    }).then((result) => {
      if (result.isConfirmed) {
        this.panierService.clearCart();
        
        Swal.fire({
          title: 'Panier vidé',
          text: 'Tous les articles ont été retirés de votre panier.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      }
    });
  }

  continuerAchats(): void {
    this.router.navigate(['/goreserve/liste-restaurant']);
  }

  passerCommande(): void {
    if (this.panierItems.length === 0) {
      Swal.fire({
        title: 'Panier vide',
        text: 'Votre panier est vide. Ajoutez des articles avant de passer commande.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (!this.currentUser) {
      Swal.fire({
        title: 'Connexion requise',
        text: 'Vous devez être connecté pour passer une commande.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Se connecter',
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
          this.router.navigate(['/login']);
        }
      });
      return;
    }

    // Rediriger vers la page de commande
    this.router.navigate(['/goreserve/commander']);
  }
}

