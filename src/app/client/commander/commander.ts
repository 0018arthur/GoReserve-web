import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PanierService } from '../../services/panier/panier.service';
import { CommandeService } from '../../services/commande/commande';
import { AuthService } from '../../services/auth/auth';
import { PanierItem } from '../../models/panierItem';
import { Utilisateur } from '../../models/Utilisateur';
import { CommandeRequest } from '../../models/CommandeRequest';
import { CommandeResponse } from '../../models/CommandeResponse';
import { NotificationResponse } from '../../models/NotificationResponse';
import { NotificationRequest } from '../../models/NotificationRequest';
import { NotificationService } from '../../services/notification/notification';
import { EtablissementService } from '../../services/etablissement/etablissement';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-commander',
  standalone: false,
  templateUrl: './commander.html',
  styleUrl: './commander.css'
})
export class Commander implements OnInit {
  commandeForm: FormGroup;
  panierItems: PanierItem[] = [];
  totalArticles = 0;
  fraisLivraison = 0;
  totalCommande = 0;
  currentUser: Utilisateur | null = null;
  isCalculatingDistance = false;
  isSubmittingCommande = false;
  distanceKm = 0;
  tarifParKm = 100; // 100 FCFA par kilomètre
  oNotificationRequest : NotificationRequest = {} as NotificationRequest;
  oNotificationResponse : NotificationResponse = {} as NotificationResponse;
  

  constructor(
    private fb: FormBuilder,
    private panierService: PanierService,
    private commandeService: CommandeService,
    private authService: AuthService,
    private router: Router,
    private notificationService : NotificationService,
    private etablissementService: EtablissementService,
  ) {
    this.commandeForm = this.fb.group({
      adresseLivraison: ['', [Validators.required, Validators.minLength(10)]],
      modePaiement: ['ESPECES', Validators.required],
      commentaires: ['']
    });
  }

  ngOnInit(): void {
    // Vérifier l'authentification
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        // Configurer le PanierService avec le trackingId de l'utilisateur
        this.panierService.setUserTrackingId(user.trackingId);
      } else {
        Swal.fire({
          title: 'Connexion requise',
          text: 'Vous devez être connecté pour passer une commande.',
          icon: 'warning',
          confirmButtonText: 'Se connecter'
        }).then(() => {
          this.router.navigate(['/login']);
        });
      }
    });

    // Charger les items du panier
    this.panierService.getPanierItems().subscribe(items => {
      this.panierItems = items;
      
      if (items.length === 0) {
        Swal.fire({
          title: 'Panier vide',
          text: 'Votre panier est vide. Ajoutez des articles avant de commander.',
          icon: 'warning',
          confirmButtonText: 'OK'
        }).then(() => {
          this.router.navigate(['/goreserve/liste-restaurant']);
        });
      }
    });

    // Charger le total des articles
    this.panierService.getPanierTotal().subscribe(total => {
      this.totalArticles = total;
      this.updateTotalCommande();
    });
  }

  // Calculer la distance et les frais de livraison
  calculerFraisLivraison(): void {
    const adresse = this.commandeForm.get('adresseLivraison')?.value;
    
    if (!adresse || adresse.trim().length < 10) {
      Swal.fire({
        title: 'Adresse invalide',
        text: 'Veuillez saisir une adresse complète.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (this.panierItems.length === 0) {
      return;
    }

    // Récupérer l'adresse du premier restaurant (tous les items doivent venir du même restaurant)
    const restaurantAdresse = this.panierItems[0]?.etablissementAdresse;
    
    if (!restaurantAdresse) {
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de récupérer l\'adresse du restaurant.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    this.isCalculatingDistance = true;

    // Simulation du calcul de distance (à remplacer par un vrai service de géolocalisation)
    // Dans une vraie implémentation, utiliser Google Maps Distance Matrix API
    setTimeout(() => {
      // Générer une distance aléatoire entre 1 et 15 km pour la simulation
      this.distanceKm = Math.floor(Math.random() * 15) + 1;
      
      // Calculer les frais : 100 FCFA par km
      this.fraisLivraison = this.distanceKm * this.tarifParKm;
      
      // Mettre à jour le service panier
      this.panierService.setFraisLivraison(this.fraisLivraison);
      
      // Mettre à jour le total
      this.updateTotalCommande();
      
      this.isCalculatingDistance = false;

      Swal.fire({
        title: 'Frais de livraison calculés !',
        html: `
          <div class="text-start">
            <p><i class="bi bi-geo-alt me-2"></i><strong>Distance :</strong> ${this.distanceKm} km</p>
            <p><i class="bi bi-currency-exchange me-2"></i><strong>Tarif :</strong> ${this.tarifParKm} FCFA/km</p>
            <hr>
            <p class="mb-0"><i class="bi bi-truck me-2"></i><strong>Frais de livraison :</strong> <span class="text-success fw-bold">${this.fraisLivraison} FCFA</span></p>
          </div>
        `,
        icon: 'success',
        confirmButtonText: 'OK'
      });
    }, 1500);
  }

  private updateTotalCommande(): void {
    this.totalCommande = this.totalArticles + this.fraisLivraison;
  }

  passerCommande(): void {
    if (this.commandeForm.invalid) {
      Object.keys(this.commandeForm.controls).forEach(key => {
        this.commandeForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (this.fraisLivraison === 0) {
      Swal.fire({
        title: 'Calculer les frais',
        text: 'Veuillez d\'abord calculer les frais de livraison.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (!this.currentUser) {
      Swal.fire({
        title: 'Utilisateur non connecté',
        text: 'Vous devez être connecté pour passer une commande.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    this.isSubmittingCommande = true;

    const userTrackingId = this.currentUser.trackingId;

    console.log('=== ÉTAPE 1: ENREGISTREMENT DU PANIER ===');
    console.log('Utilisation du PanierService pour enregistrer le panier');
    console.log('==========================================');

    // ÉTAPE 1: Enregistrer le panier via le PanierService
    this.panierService.enregistrerPanier().subscribe({
      next: (panierResponse) => {
        console.log('Panier créé avec succès:', panierResponse);
        console.log('TrackingId du panier généré par le backend:', panierResponse.trackingId);
        
        // Stocker le trackingId du panier pour l'utiliser dans le message de succès
        const panierTrackingId = panierResponse.trackingId;
        
        // ÉTAPE 2: Créer la commande avec le trackingId du panier récupéré du backend
        const commandeRequest: CommandeRequest = {
          adresseLivraison: this.commandeForm.value.adresseLivraison,
          modePaiement: this.commandeForm.value.modePaiement,
          statut: 'EN_ATTENTE',
          prixTotal: this.totalCommande,
          utilisateurTrackingId: userTrackingId,
          panierTrackingId: panierTrackingId
        };

        console.log('=== ÉTAPE 2: CRÉATION DE LA COMMANDE ===');
        console.log('CommandeRequest:', commandeRequest);
        console.log('PanierTrackingId:', panierTrackingId);
        console.log('==========================================');

        // Créer la commande
        this.commandeService.createCommande(commandeRequest).subscribe({
          next: (response) => {
            console.log('Commande créée avec succès:', response);
            
            // Vérifier que la réponse n'est pas null
            if (!response) {
              console.error('Erreur: La réponse de création de commande est null');
              this.isSubmittingCommande = false;
              Swal.fire({
                title: 'Erreur',
                text: 'La commande n\'a pas pu être créée. Veuillez réessayer.',
                icon: 'error',
                confirmButtonText: 'OK'
              });
              return;
            }
            // Envoyer la notification au gérant AVANT de vider le panier
            if (this.panierItems.length > 0) {
              const etablissementTrackingId = this.panierItems[0].etablissementTrackingId;
              if (etablissementTrackingId) {
                this.etablissementService.getEtablissementById(etablissementTrackingId).subscribe({
                  next: (etablissement: any) => {
                    this.oNotificationRequest.titre = 'Nouvelle commande 🛎️';
                    this.oNotificationRequest.message = `Vous avez reçu une nouvelle commande de ${this.currentUser?.prenom} ${this.currentUser?.nom} d'un montant de ${this.totalCommande} FCFA.`;
                    this.oNotificationRequest.utilisateur = etablissement.gerantTrackingId || '';
                    
                    console.log("Envoi de la notification au gérant :", this.oNotificationRequest);
                    this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
                      next: (notification) => {
                        console.log('Notification envoyée:', notification);
                      },
                      error: (err) => console.error("Erreur lors de la création de la notification :", err)
                    });
                  },
                  error: (err: any) => console.error("Erreur lors de la récupération de l'établissement :", err)
                });
              } else {
                console.error("EtablissementTrackingId manquant dans le panier");
              }
            }
            
            // Vider le panier local APRÈS avoir envoyé la notification
            this.panierService.clearCart();
            
            this.isSubmittingCommande = false;
            
            Swal.fire({
              title: 'Commande passée !',
              html: `
                <div class="text-start">
                  <p>Votre commande a été enregistrée avec succès.</p>
                  <hr>
                  <p><strong>Numéro de commande :</strong> ${response.trackingId}</p>
                  <p><strong>Total :</strong> ${this.totalCommande.toFixed(2)} FCFA</p>
                  <p><strong>Livraison estimée :</strong> 30-45 minutes</p>
                  <hr>
                  <p class="text-muted small mb-0">Vous recevrez une notification lorsque votre commande sera en cours de préparation.</p>
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'Voir mes commandes'
            }).then(() => {
              this.router.navigate(['/goreserve/mes-commandes']);
            });
          },
          error: (error) => {
            console.error('Erreur lors de la création de la commande:', error);
            this.isSubmittingCommande = false;
            
            let errorMessage = 'Une erreur est survenue lors de la création de votre commande.';
            
            if (error.status === 403) {
              errorMessage = 'Accès refusé. Vérifiez vos permissions ou contactez le support.';
            } else if (error.status === 401) {
              errorMessage = 'Non autorisé. Vérifiez vos informations de connexion.';
            } else if (error.status === 400) {
              errorMessage = 'Données invalides. Vérifiez vos informations.';
            } else if (error.status === 500) {
              errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
            }
            
            Swal.fire({
              title: 'Erreur lors de la création de la commande',
              html: `
                <div class="text-start">
                  <p><strong>Code d'erreur :</strong> ${error.status}</p>
                  <p><strong>Message :</strong> ${errorMessage}</p>
                  <hr>
                  <p class="small text-muted mb-0">Détails techniques dans la console du navigateur.</p>
                </div>
              `,
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors de la création du panier:', error);
        this.isSubmittingCommande = false;
        
        let errorMessage = 'Une erreur est survenue lors de la création du panier.';
        
        if (error.status === 403) {
          errorMessage = 'Accès refusé. Vérifiez vos permissions ou contactez le support.';
        } else if (error.status === 401) {
          errorMessage = 'Non autorisé. Vérifiez vos informations de connexion.';
        } else if (error.status === 400) {
          errorMessage = 'Données invalides. Vérifiez vos informations.';
        } else if (error.status === 500) {
          errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
        }
        
        Swal.fire({
          title: 'Erreur lors de la création du panier',
          html: `
            <div class="text-start">
              <p><strong>Code d'erreur :</strong> ${error.status}</p>
              <p><strong>Message :</strong> ${errorMessage}</p>
              <hr>
              <p class="small text-muted mb-0">Détails techniques dans la console du navigateur.</p>
            </div>
          `,
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }


  retourPanier(): void {
    this.router.navigate(['/goreserve/panier']);
  }

  getRestaurantNom(): string {
    return this.panierItems.length > 0 ? (this.panierItems[0].etablissementNom || 'Restaurant') : 'Restaurant';
  }

  getRestaurantAdresse(): string {
    return this.panierItems.length > 0 ? (this.panierItems[0].etablissementAdresse || 'Adresse non disponible') : 'Adresse non disponible';
  }
}

