import { Component, OnInit, OnDestroy } from '@angular/core';
import { ReservationChambreService } from '../../services/reservationChambre/reservation-chambre';
import { ReservationTableService } from '../../services/reservationTable/reservation-table';
import { FactureReservationTableService } from '../../services/facture-reservation-table/facture-reservation-table';
import { ReservationChambreResponse } from '../../models/ReservationChambreResponse';
import { ReservationTableResponse } from '../../models/ReservationTableResponse';
import { ReservationTableRequest } from '../../models/ReservationTableRequest';
import { FactureReservationTableResponse } from '../../models/FactureReservationTableResponse';
import { FactureReservationTableRequest } from '../../models/FactureReservationTableRequest';
import { AuthService } from '../../services/auth/auth';
import { Utilisateur } from '../../models/Utilisateur';
import { NotificationService } from '../../services/notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-mes-reservations',
  standalone: false,
  templateUrl: './mes-reservations.html',
  styleUrl: './mes-reservations.css'
})
export class MesReservations implements OnInit, OnDestroy {
  
  // États de chargement
  isLoadingHotelReservations: boolean = true;
  isLoadingRestaurantReservations: boolean = true;
  
  // Données des réservations d'hôtel
  hotelReservations: ReservationChambreResponse[] = [];
  activeHotelReservations: ReservationChambreResponse[] = [];
  cancelledHotelReservations: ReservationChambreResponse[] = [];
  
  // Données des réservations de restaurant
  restaurantReservations: ReservationTableResponse[] = [];
  activeRestaurantReservations: ReservationTableResponse[] = [];
  cancelledRestaurantReservations: ReservationTableResponse[] = [];
  
  // Map pour stocker les factures par réservation
  facturesMap: Map<string, FactureReservationTableResponse[]> = new Map();
  
  // Utilisateur connecté
  currentUser: Utilisateur | null = null;
  
  // Gestion des erreurs
  error: string = '';

  // Subscription pour éviter les fuites mémoire
  private userSubscription?: Subscription;

  // Modal de détails de réservation
  isReservationDetailModalOpen: boolean = false;
  selectedReservationForDetail: ReservationChambreResponse | null = null;
  
  // Base URL pour les images
  protected baseUrl = environment.baseUrl;
  
  // Index de l'image actuelle pour le carrousel
  private currentImageIndex: number = 0;

  constructor(
    private reservationChambreService: ReservationChambreService,
    private reservationTableService: ReservationTableService,
    private factureReservationTableService: FactureReservationTableService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private etablissementService: EtablissementService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  ngOnDestroy(): void {
    // Nettoyer la subscription pour éviter les fuites mémoire
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  /**
   * Charge les informations de l'utilisateur connecté
   */
  loadCurrentUser(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.loadHotelReservations();
        this.loadRestaurantReservations();
      } else {
        this.error = 'Aucun utilisateur connecté';
        this.isLoadingHotelReservations = false;
        this.isLoadingRestaurantReservations = false;
      }
    });
  }

  /**
   * Charge toutes les réservations d'hôtel de l'utilisateur
   */
  loadHotelReservations(): void {
    if (!this.currentUser) {
      this.isLoadingHotelReservations = false;
      return;
    }

    this.isLoadingHotelReservations = true;
    this.reservationChambreService.getReservations().subscribe({
      next: (reservations) => {
        // Filtrer les réservations de l'utilisateur connecté
        console.log('Toutes les réservations:', reservations);
        console.log('ID utilisateur connecté:', this.currentUser?.trackingId);
        
        // Boucle pour afficher l'utilisateurTrackingId de chaque réservation
        if (reservations && reservations.length > 0) {
          console.log('=== UtilisateurTrackingId de chaque réservation ===');
          reservations.forEach((reservation, index) => {
            console.log(`Réservation ${index + 1}:`, {
              trackingId: reservation.trackingId,
              utilisateurTrackingId: reservation.utilisateurTrackingId,
              nomComplet: reservation.nomComplet,
              statut: reservation.statut
            });
          });
        }
        
        this.hotelReservations = (reservations || []).filter(
          reservation => reservation.utilisateurTrackingId === this.currentUser?.trackingId
        );
        console.log('Réservations filtrées pour cet utilisateur:', this.hotelReservations);
        
        // Séparer les réservations actives et annulées
        this.activeHotelReservations = this.hotelReservations.filter(
          reservation => reservation.statut === 'CONFIRMEE'
        );
        console.log(this.activeHotelReservations);
        
        this.cancelledHotelReservations = this.hotelReservations.filter(
          reservation => reservation.statut === 'ANNULEE'
        );
        
        this.isLoadingHotelReservations = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des réservations d\'hôtel:', error);
        this.error = 'Erreur lors du chargement des réservations d\'hôtel';
        this.isLoadingHotelReservations = false;
      }
    });
  }

  /**
   * Charge toutes les réservations de restaurant de l'utilisateur
   */
  loadRestaurantReservations(): void {
    if (!this.currentUser) {
      this.isLoadingRestaurantReservations = false;
      return;
    }

    this.isLoadingRestaurantReservations = true;
    this.reservationTableService.getReservations().subscribe({
      next: (reservations) => {
        // Filtrer les réservations de l'utilisateur connecté
        this.restaurantReservations = (reservations || []).filter(
          reservation => reservation.utilisateurTrackingId === this.currentUser?.trackingId
        );
        
        console.log('Réservations de table filtrées pour cet utilisateur:', this.restaurantReservations);
        
        // Afficher toutes les réservations peu importe le statut
        this.activeRestaurantReservations = this.restaurantReservations;
        
        // Garder les réservations annulées séparées pour l'onglet dédié
        this.cancelledRestaurantReservations = this.restaurantReservations.filter(
          reservation => reservation.statut === 'ANNULEE'
        );
        
        // Charger les factures pour chaque réservation
        this.loadFacturesForReservations();
        
        this.isLoadingRestaurantReservations = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des réservations de restaurant:', error);
        this.error = 'Erreur lors du chargement des réservations de restaurant';
    this.isLoadingRestaurantReservations = false;
      }
    });
  }

  /**
   * Charge les factures pour toutes les réservations de restaurant
   */
  loadFacturesForReservations(): void {
    console.log('🔍 Chargement des factures pour', this.restaurantReservations.length, 'réservations');
    this.restaurantReservations.forEach(reservation => {
      console.log('📋 Recherche des factures pour la réservation:', reservation.trackingId);
      this.factureReservationTableService.getFacturesByReservationId(reservation.trackingId).subscribe({
        next: (factures) => {
          console.log(`✅ Factures reçues pour ${reservation.trackingId}:`, factures);
          
          // L'API peut retourner soit un objet unique, soit un tableau, soit null
          if (factures) {
            let facturesArray: FactureReservationTableResponse[] = [];
            
            // Si c'est un tableau
            if (Array.isArray(factures)) {
              facturesArray = factures;
              console.log(`📦 Type: TABLEAU avec ${facturesArray.length} facture(s)`);
            } 
            // Si c'est un objet unique
            else {
              facturesArray = [factures as FactureReservationTableResponse];
              console.log(`📦 Type: OBJET UNIQUE converti en tableau`);
            }
            
            if (facturesArray.length > 0) {
              this.facturesMap.set(reservation.trackingId, facturesArray);
              console.log(`💾 Factures stockées dans la map pour ${reservation.trackingId}:`, facturesArray);
            } else {
              console.log(`⚠️ Tableau vide pour ${reservation.trackingId}`);
            }
          } else {
            console.log(`⚠️ Aucune facture (null) pour ${reservation.trackingId}`);
          }
        },
        error: (error) => {
          console.error(`❌ Erreur lors du chargement des factures pour la réservation ${reservation.trackingId}:`, error);
        }
      });
    });
  }

  /**
   * Récupère les factures pour une réservation donnée
   */
  getFacturesForReservation(reservationTrackingId: string): FactureReservationTableResponse[] {
    return this.facturesMap.get(reservationTrackingId) || [];
  }

  /**
   * Vérifie si une réservation a une facture impayée
   */
  hasUnpaidFacture(reservationTrackingId: string): boolean {
    const factures = this.getFacturesForReservation(reservationTrackingId);
    return factures.some(facture => !facture.estPaye);
  }

  /**
   * Vérifie si le bouton de paiement doit être affiché
   * Conditions: statut CONFIRMEE ET facture impayée (estPaye = false)
   */
  shouldShowPaymentButton(reservation: ReservationTableResponse): boolean {
    console.log('🔍 Vérification bouton paiement pour réservation:', reservation.trackingId);
    console.log('   Statut de la réservation:', reservation.statut);
    
    if (reservation.statut !== 'CONFIRMEE') {
      console.log('   ❌ Statut n\'est pas CONFIRMEE');
      return false;
    }
    
    const factures = this.getFacturesForReservation(reservation.trackingId);
    console.log('   Factures trouvées:', factures);
    console.log('   Nombre de factures:', factures.length);
    
    if (factures.length === 0) {
      console.log('   ❌ Aucune facture trouvée');
      return false;
    }
    
    const hasUnpaid = factures.some(facture => facture.estPaye === false);
    console.log('   A des factures impayées (estPaye = false):', hasUnpaid);
    
    const result = factures.length > 0 && hasUnpaid;
    console.log('   ✅ Résultat final - Afficher le bouton:', result);
    
    return result;
  }

  /**
   * Payer une facture
   */
  payerFacture(facture: FactureReservationTableResponse): void {
    Swal.fire({
      title: 'Payer la facture',
      html: `
        <div style="text-align: left;">
          <p class="mb-3"><strong>Détails de la facture</strong></p>
          <ul style="list-style: none; padding-left: 0;">
            <li>💰 Montant : <strong>${facture.montantTotal} FCFA</strong></li>
            <li>📅 Date d'émission : ${this.formatDateSimple(facture.dateEmission)}</li>
            <li>🍽️ Réservation : ${facture.dateReservation} à ${facture.heureReservation}</li>
          </ul>
          <hr>
          <div class="mb-3">
            <label for="modePaiement" class="form-label fw-bold">Mode de paiement *</label>
            <select id="modePaiement" class="swal2-input" style="width: 100%;">
              <option value="">Sélectionner...</option>
              <option value="CARTE_BANCAIRE">Carte bancaire</option>
              <option value="MOBILE_MONEY">Mobile Money</option>
              <option value="VIREMENT">Virement bancaire</option>
            </select>
          </div>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Payer maintenant',
      cancelButtonText: 'Annuler',
      width: '550px',
      preConfirm: () => {
        const modePaiement = (document.getElementById('modePaiement') as HTMLSelectElement)?.value;

        if (!modePaiement) {
          Swal.showValidationMessage('Veuillez sélectionner un mode de paiement');
          return false;
        }

        return { modePaiement };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        // Mettre à jour la facture avec le mode de paiement et estPaye = true
        const updateRequest: FactureReservationTableRequest = {
          montantTotal: facture.montantTotal,
          estPaye: true,
          modePaiement: result.value.modePaiement,
          reservationTrackingId: facture.reservationTrackingId
        };

        this.factureReservationTableService.updateFactureReservationTable(facture.trackingId, updateRequest).subscribe({
          next: (response) => {
            // Trouver la réservation correspondante
            const reservation = this.restaurantReservations.find(
              r => r.trackingId === facture.reservationTrackingId
            );

            if (reservation) {
              // Mettre à jour le statut de la réservation à VALIDEE
              const reservationUpdateRequest: ReservationTableRequest = {
                dateReservation: new Date(reservation.dateReservation),
                heureReservation: reservation.heureReservation,
                nombrePersonnes: reservation.nombrePersonnes,
                nomClient: reservation.nomClient,
                email: reservation.email,
                telephone: reservation.telephone,
                statut: 'VALIDEE', // Changement de statut après paiement
                etablissementTrackingId: reservation.etablissementTrackingId,
                utilisateurTrackingId: reservation.utilisateurTrackingId
              };

              this.reservationTableService.updateReservation(reservation.trackingId, reservationUpdateRequest).subscribe({
                next: (updatedReservation) => {
                  console.log('✅ Statut de la réservation mis à jour à VALIDEE:', updatedReservation);
                  
                  // Envoyer une notification au gérant
                  this.envoyerNotificationGerantPaiement(reservation, response);
                  
                  Swal.fire({
                    title: 'Paiement réussi !',
                    html: `
                      <div style="text-align: left;">
                        <p><strong>✅ Votre paiement a été effectué avec succès</strong></p>
                        <ul style="list-style: none; padding-left: 0;">
                          <li>💰 Montant payé : ${response.montantTotal} FCFA</li>
                          <li>💳 Mode de paiement : ${response.modePaiement}</li>
                        </ul>
                        <hr>
                        <p class="mt-3">
                          <i class="fas fa-check-circle text-success me-2"></i>
                          Votre réservation est maintenant validée !
                        </p>
                        <p class="text-info">
                          <i class="fas fa-bell me-1"></i>
                          Le gérant du restaurant a été notifié de votre paiement.
                        </p>
                        <p class="text-muted">Vous recevrez un email de confirmation.</p>
                      </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#5143D9',
                    confirmButtonText: 'OK'
                  });
                  
                  // Recharger les données
                  this.loadRestaurantReservations();
                },
                error: (reservationError) => {
                  console.error('Erreur lors de la mise à jour du statut de la réservation:', reservationError);
                  
                  // Même si la mise à jour de la réservation échoue, le paiement a réussi
                  Swal.fire({
                    title: 'Paiement réussi !',
                    html: `
                      <div style="text-align: left;">
                        <p><strong>✅ Votre paiement a été effectué avec succès</strong></p>
                        <ul style="list-style: none; padding-left: 0;">
                          <li>💰 Montant payé : ${response.montantTotal} FCFA</li>
                          <li>💳 Mode de paiement : ${response.modePaiement}</li>
                        </ul>
                        <hr>
                        <p class="mt-3 text-warning">
                          <i class="fas fa-exclamation-triangle me-2"></i>
                          Le paiement a réussi mais une erreur est survenue lors de la mise à jour du statut.
                        </p>
                        <p class="text-muted">Contactez le support si nécessaire.</p>
                      </div>
                    `,
                    icon: 'warning',
                    confirmButtonColor: '#5143D9',
                    confirmButtonText: 'OK'
                  });
                  
                  // Recharger les données quand même
                  this.loadRestaurantReservations();
                }
              });
            } else {
              // Si on ne trouve pas la réservation, afficher quand même le succès du paiement
              Swal.fire({
                title: 'Paiement réussi !',
                html: `
                  <div style="text-align: left;">
                    <p><strong>✅ Votre paiement a été effectué avec succès</strong></p>
                    <ul style="list-style: none; padding-left: 0;">
                      <li>💰 Montant payé : ${response.montantTotal} FCFA</li>
                      <li>💳 Mode de paiement : ${response.modePaiement}</li>
                    </ul>
                  </div>
                `,
                icon: 'success',
                confirmButtonColor: '#5143D9',
                confirmButtonText: 'OK'
              });
              
              // Recharger les données
              this.loadRestaurantReservations();
            }
          },
          error: (error) => {
            console.error('Erreur lors du paiement de la facture:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Une erreur est survenue lors du paiement. Veuillez réessayer.',
              icon: 'error',
              confirmButtonColor: '#d33',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  /**
   * Formate une date pour l'affichage
   */
  formatDate(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Formate une date simple (sans heure)
   */
  formatDateSimple(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    });
  }

  /**
   * Formate une heure
   */
  formatTime(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Gère l'annulation d'une réservation d'hôtel
   */
  cancelHotelReservation(reservation: ReservationChambreResponse): void {
    // TODO: Implémenter la logique d'annulation
    console.log('Annulation de la réservation:', reservation.trackingId);
  }

  /**
   * Gère la modification d'une réservation d'hôtel
   */
  modifyHotelReservation(reservation: ReservationChambreResponse): void {
    // TODO: Implémenter la logique de modification
    console.log('Modification de la réservation:', reservation.trackingId);
  }

  /**
   * Gère l'affichage des détails d'une réservation d'hôtel
   */
  viewHotelReservation(reservation: ReservationChambreResponse): void {
    this.selectedReservationForDetail = reservation;
    this.isReservationDetailModalOpen = true;
    // Réinitialiser l'index de l'image
    this.currentImageIndex = 0;
  }

  /**
   * Ferme le modal de détails de réservation
   */
  closeReservationDetailModal(): void {
    this.isReservationDetailModalOpen = false;
    this.selectedReservationForDetail = null;
  }

  /**
   * Retourne le statut formaté d'une réservation
   */
  getReservationStatusText(status: string): string {
    switch (status) {
      case 'CONFIRMEE':
        return 'Confirmée';
      case 'EN_ATTENTE':
        return 'En attente';
      case 'ANNULEE':
        return 'Annulée';
      case 'TERMINEE':
        return 'Terminée';
      default:
        return status;
    }
  }

  /**
   * Retourne la classe CSS pour le statut
   */
  getReservationStatusClass(status: string): string {
    switch (status) {
      case 'CONFIRMEE':
        return 'text-success';
      case 'EN_ATTENTE':
        return 'text-warning';
      case 'ANNULEE':
        return 'text-danger';
      case 'TERMINEE':
        return 'text-info';
      default:
        return 'text-muted';
    }
  }

  /**
   * Retourne la classe CSS pour le badge de statut
   */
  getReservationStatusBadgeClass(status: string): string {
    switch (status) {
      case 'CONFIRMEE':
        return 'bg-success';
      case 'EN_ATTENTE':
        return 'bg-warning';
      case 'ANNULEE':
        return 'bg-danger';
      case 'TERMINEE':
        return 'bg-info';
      default:
        return 'bg-secondary';
    }
  }

  /**
   * Fonction de tracking pour les boucles ngFor
   */
  trackByReservationId(index: number, reservation: ReservationChambreResponse): string {
    return reservation.trackingId;
  }

  /**
   * Gère les erreurs d'image
   */
  onImageError(event: any): void {
    event.target.src = 'assets/images/category/directory/01.jpg';
  }

  /**
   * Retourne l'URL de l'image de la chambre
   */
  getChambreImageUrl(reservation: ReservationChambreResponse | null): string {
    if (!reservation) {
      return 'assets/images/category/directory/01.jpg';
    }

    // Essayer d'abord les images directes de la chambre
    if (reservation.imagesChambre && reservation.imagesChambre.length > 0) {
      const imageUrl = this.baseUrl + reservation.imagesChambre[0];
      console.log('Image URL from imagesChambre:', imageUrl);
      return imageUrl;
    }

    // Essayer ensuite les images dans le tableau chambres
    if (reservation.chambres && reservation.chambres.length > 0 && reservation.chambres[0].images && reservation.chambres[0].images.length > 0) {
      const imageUrl = this.baseUrl + reservation.chambres[0].images[0];
      console.log('Image URL from chambres array:', imageUrl);
      return imageUrl;
    }

    // Si pas d'images, utiliser l'image par défaut
    console.log('No images found, using default image');
    return 'assets/images/category/directory/01.jpg';
  }

  /**
   * Retourne toutes les images de la chambre
   */
  getChambreImages(reservation: ReservationChambreResponse | null): string[] {
    if (!reservation) {
      return [];
    }

    // Essayer d'abord les images directes de la chambre
    if (reservation.imagesChambre && reservation.imagesChambre.length > 0) {
      console.log('Images from imagesChambre:', reservation.imagesChambre);
      return reservation.imagesChambre;
    }

    // Essayer ensuite les images dans le tableau chambres
    if (reservation.chambres && reservation.chambres.length > 0 && reservation.chambres[0].images && reservation.chambres[0].images.length > 0) {
      console.log('Images from chambres array:', reservation.chambres[0].images);
      return reservation.chambres[0].images;
    }

    return [];
  }

  /**
   * Retourne l'URL complète d'une image
   */
  getImageUrl(imagePath: string): string {
    if (!imagePath) {
      return 'assets/images/category/directory/01.jpg';
    }
    return this.baseUrl + imagePath;
  }

  /**
   * Obtient l'index de l'image actuelle
   */
  getCurrentImageIndex(): number {
    return this.currentImageIndex;
  }

  /**
   * Passe à l'image suivante
   */
  nextImage(totalImages: number): void {
    this.currentImageIndex = (this.currentImageIndex + 1) % totalImages;
  }

  /**
   * Passe à l'image précédente
   */
  previousImage(totalImages: number): void {
    this.currentImageIndex = this.currentImageIndex === 0 ? totalImages - 1 : this.currentImageIndex - 1;
  }

  /**
   * Affiche le modal QR code en grand
   */
  showQrCodeModal(): void {
    const modal = document.getElementById('qrCodeModal');
    if (modal) {
      const bootstrapModal = new (window as any).bootstrap.Modal(modal);
      bootstrapModal.show();
    }
  }

  /**
   * Envoie une notification au gérant lors du paiement d'une facture de réservation
   */
  private envoyerNotificationGerantPaiement(reservation: ReservationTableResponse, facture: FactureReservationTableResponse): void {
    // Récupérer l'établissement pour obtenir le gerantTrackingId
    this.etablissementService.getEtablissementById(reservation.etablissementTrackingId).subscribe({
      next: (etablissement) => {
        if (!etablissement?.gerantTrackingId) {
          console.warn('Aucun gérantTrackingId trouvé pour cet établissement');
          return;
        }

        const notificationRequest: NotificationRequest = {
          titre: 'Paiement de facture reçu ! 💰',
          message: `Le client ${reservation.nomClient} a payé la facture de ${facture.montantTotal} FCFA pour sa réservation du ${this.formatDateSimple(reservation.dateReservation)} à ${reservation.heureReservation}. Mode de paiement: ${facture.modePaiement}.`,
          utilisateur: etablissement.gerantTrackingId,
          lu: false,
          dateEnvoi: new Date().toISOString()
        };

        console.log('=== ENVOI NOTIFICATION AU GÉRANT (PAIEMENT FACTURE) ===');
        console.log('Gérant:', etablissement.gerantTrackingId);
        console.log('Établissement:', etablissement.nom);
        console.log('Réservation:', reservation.trackingId);
        console.log('Client:', reservation.nomClient);
        console.log('Montant:', facture.montantTotal, 'FCFA');
        console.log('Mode de paiement:', facture.modePaiement);
        console.log('Date:', reservation.dateReservation);
        console.log('Heure:', reservation.heureReservation);
        console.log('======================================================');

        this.notificationService.saveNotification(notificationRequest).subscribe({
          next: (notification) => {
            console.log('Notification de paiement envoyée au gérant:', notification);
          },
          error: (error) => {
            console.error('Erreur lors de l\'envoi de la notification de paiement au gérant:', error);
            // Ne pas bloquer l'interface si la notification échoue
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors de la récupération de l\'établissement pour la notification:', error);
      }
    });
  }
}
