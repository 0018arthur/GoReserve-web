import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { ReservationChambreService } from '../../services/reservationChambre/reservation-chambre';
import { ReservationTableService } from '../../services/reservationTable/reservation-table';
import { FactureReservationTableService } from '../../services/facture-reservation-table/facture-reservation-table';
import { AuthService } from '../../services/auth/auth';
import { ReservationChambreResponse } from '../../models/ReservationChambreResponse';
import { ReservationTableResponse } from '../../models/ReservationTableResponse';
import { ReservationTableRequest } from '../../models/ReservationTableRequest';
import { FactureReservationTableRequest } from '../../models/FactureReservationTableRequest';
import { FactureReservationTableResponse } from '../../models/FactureReservationTableResponse';
import { Utilisateur } from '../../models/Utilisateur';
import { NotificationService } from '../../services/notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';
import { environment } from '../../../environments/environment.development';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reservations',
  standalone: false,
  templateUrl: './reservations.html',
  styleUrl: './reservations.css'
})
export class Reservations implements OnInit, OnDestroy {
  reservations: ReservationChambreResponse[] = [];
  reservationsTable: ReservationTableResponse[] = [];
  isLoading: boolean = true;
  isLoadingTable: boolean = true;
  error: string = '';
  errorTable: string = '';
  currentUser: Utilisateur | null = null;
  
  // Filtres
  searchTerm: string = '';
  statusFilter: string = '';
  dateFilter: string = '';
  
  // Filtres pour les tables
  searchTermTable: string = '';
  statusFilterTable: string = '';
  dateFilterTable: string = '';
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalItems: number = 0;
  
  // Pagination pour les tables
  currentPageTable: number = 1;
  itemsPerPageTable: number = 10;
  totalItemsTable: number = 0;
  
  // Map pour stocker les factures par réservation
  facturesMap: Map<string, any[]> = new Map();
  
  private userSubscription?: Subscription;

  constructor(
    @Inject(ReservationChambreService) private reservationChambreService: ReservationChambreService,
    @Inject(ReservationTableService) private reservationTableService: ReservationTableService,
    @Inject(FactureReservationTableService) private factureReservationTableService: FactureReservationTableService,
    @Inject(AuthService) private authService: AuthService,
    @Inject(NotificationService) private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    // Appel direct pour s'assurer que les réservations se chargent
    this.loadReservations();
    this.loadReservationsTable();
  }

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  loadCurrentUser(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadReservations();
      } else {
        this.error = 'Utilisateur non connecté';
        this.isLoading = false;
      }
    });
  }

  loadReservations(): void {
    this.isLoading = true;
    this.error = '';
    
    if (!this.currentUser?.trackingId) {
      this.error = 'Utilisateur non identifié';
      this.isLoading = false;
      return;
    }
    
    this.reservationChambreService.getReservationsByGerant(this.currentUser.trackingId).subscribe({
      next: (reservations) => {
        // Trier les réservations par date d'arrivée (les plus récentes en premier)
        this.reservations = reservations.sort((a, b) => {
          const dateA = new Date(a.dateArrivee);
          const dateB = new Date(b.dateArrivee);
          return dateB.getTime() - dateA.getTime(); // Ordre décroissant (plus récent en premier)
        });
        this.totalItems = this.reservations.length;
        this.isLoading = false;
        console.log('Réservations chargées et triées par date:', this.reservations);
      },
      error: (error) => {
        this.error = 'Erreur lors du chargement des réservations';
        this.isLoading = false;
        console.error('Erreur:', error);
      }
    });
  }

  loadReservationsTable(): void {
    this.isLoadingTable = true;
    this.errorTable = '';
    
    // Pour le moment, on charge toutes les réservations de table
    // TODO: Ajouter une méthode pour filtrer par gérant si nécessaire
    this.reservationTableService.getReservations().subscribe({
      next: (reservations) => {
        this.reservationsTable = reservations;
        this.totalItemsTable = this.reservationsTable.length;
        
        // Charger les factures pour chaque réservation
        this.loadFacturesForReservations();
        
        this.isLoadingTable = false;
        console.log('Réservations de table chargées:', this.reservationsTable);
      },
      error: (error) => {
        this.errorTable = 'Erreur lors du chargement des réservations de table';
        this.isLoadingTable = false;
        console.error('Erreur:', error);
      }
    });
  }

  /**
   * Charge les factures pour toutes les réservations de table
   */
  loadFacturesForReservations(): void {
    this.reservationsTable.forEach(reservation => {
      this.factureReservationTableService.getFacturesByReservationId(reservation.trackingId).subscribe({
        next: (factures) => {
          // L'API peut retourner soit un objet unique, soit un tableau, soit null
          if (factures) {
            let facturesArray: FactureReservationTableResponse[] = [];
            
            // Si c'est un tableau
            if (Array.isArray(factures)) {
              facturesArray = factures;
            } 
            // Si c'est un objet unique
            else {
              facturesArray = [factures as FactureReservationTableResponse];
            }
            
            if (facturesArray.length > 0) {
              this.facturesMap.set(reservation.trackingId, facturesArray);
            }
          }
        },
        error: (error) => {
          console.error(`Erreur lors du chargement des factures pour la réservation ${reservation.trackingId}:`, error);
        }
      });
    });
  }

  /**
   * Vérifie si une facture existe déjà pour une réservation
   */
  hasFacture(reservationTrackingId: string): boolean {
    const factures = this.facturesMap.get(reservationTrackingId);
    return factures !== undefined && factures.length > 0;
  }

  /**
   * Vérifie si on peut créer une facture pour cette réservation
   * Condition: statut CONFIRMEE ET aucune facture n'existe encore
   */
  canCreateFacture(reservation: ReservationTableResponse): boolean {
    return reservation.statut === 'CONFIRMEE' && !this.hasFacture(reservation.trackingId);
  }

  // Filtrage des réservations
  get filteredReservations(): ReservationChambreResponse[] {
    let filtered = this.reservations;

    // Filtre par terme de recherche
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(reservation => 
        reservation.nomComplet?.toLowerCase().includes(term) ||
        reservation.email?.toLowerCase().includes(term) ||
        reservation.telephone?.includes(term) ||
        reservation.trackingId?.toLowerCase().includes(term)
      );
    }

    // Filtre par statut
    if (this.statusFilter) {
      filtered = filtered.filter(reservation => 
        reservation.statut === this.statusFilter
      );
    }

    // Filtre par date
    if (this.dateFilter) {
      const filterDate = new Date(this.dateFilter);
      filtered = filtered.filter(reservation => {
        const arrivalDate = new Date(reservation.dateArrivee);
        return arrivalDate.toDateString() === filterDate.toDateString();
      });
    }

    return filtered;
  }

  // Pagination
  get paginatedReservations(): ReservationChambreResponse[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredReservations.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredReservations.length / this.itemsPerPage);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  // Filtrage des réservations de table
  get filteredReservationsTable(): ReservationTableResponse[] {
    let filtered = this.reservationsTable;

    // Filtre par terme de recherche
    if (this.searchTermTable) {
      const term = this.searchTermTable.toLowerCase();
      filtered = filtered.filter(reservation => 
        reservation.nomClient?.toLowerCase().includes(term) ||
        reservation.email?.toLowerCase().includes(term) ||
        reservation.telephone?.includes(term) ||
        reservation.trackingId?.toLowerCase().includes(term) ||
        reservation.etablissementNom?.toLowerCase().includes(term)
      );
    }

    // Filtre par statut
    if (this.statusFilterTable) {
      filtered = filtered.filter(reservation => 
        reservation.statut === this.statusFilterTable
      );
    }

    // Filtre par date
    if (this.dateFilterTable) {
      const filterDate = new Date(this.dateFilterTable);
      filtered = filtered.filter(reservation => {
        const reservationDate = new Date(reservation.dateReservation);
        return reservationDate.toDateString() === filterDate.toDateString();
      });
    }

    return filtered;
  }

  // Pagination pour les tables
  get paginatedReservationsTable(): ReservationTableResponse[] {
    const startIndex = (this.currentPageTable - 1) * this.itemsPerPageTable;
    const endIndex = startIndex + this.itemsPerPageTable;
    return this.filteredReservationsTable.slice(startIndex, endIndex);
  }

  get totalPagesTable(): number {
    return Math.ceil(this.filteredReservationsTable.length / this.itemsPerPageTable);
  }

  onPageChangeTable(page: number): void {
    this.currentPageTable = page;
  }

  // Méthodes utilitaires
  formatDate(date: Date | string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatDateSimple(date: Date | string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  getReservationStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'CONFIRMEE': 'Confirmée',
      'VALIDEE': 'Validée',
      'ANNULEE': 'Annulée',
      'EN_ATTENTE': 'En attente',
      'EN_COURS': 'En cours',
      'TERMINEE': 'Terminée'
    };
    return statusMap[status] || status;
  }

  getReservationStatusClass(status: string): string {
    const classMap: { [key: string]: string } = {
      'CONFIRMEE': 'text-success',
      'VALIDEE': 'text-primary',
      'ANNULEE': 'text-danger',
      'EN_ATTENTE': 'text-warning',
      'EN_COURS': 'text-info',
      'TERMINEE': 'text-secondary'
    };
    return classMap[status] || 'text-muted';
  }

  getReservationStatusBadgeClass(status: string): string {
    const badgeMap: { [key: string]: string } = {
      'CONFIRMEE': 'bg-success',
      'VALIDEE': 'bg-primary',
      'ANNULEE': 'bg-danger',
      'EN_ATTENTE': 'bg-warning',
      'EN_COURS': 'bg-info',
      'TERMINEE': 'bg-secondary'
    };
    return badgeMap[status] || 'bg-secondary';
  }

  getPaymentStatusText(reservation: ReservationChambreResponse): string {
    if (reservation.montantPayeEnLigne && reservation.montantAPayerALArrivee) {
      if (reservation.montantAPayerALArrivee === 0) {
        return 'Payé';
      } else {
        return 'Paiement partiel';
      }
    }
    return 'En attente';
  }

  getPaymentStatusClass(reservation: ReservationChambreResponse): string {
    if (reservation.montantPayeEnLigne && reservation.montantAPayerALArrivee) {
      if (reservation.montantAPayerALArrivee === 0) {
        return 'bg-success';
      } else {
        return 'bg-warning';
      }
    }
    return 'bg-info';
  }

  // Modal de détails
  isReservationDetailModalOpen: boolean = false;
  selectedReservationForDetail: ReservationChambreResponse | null = null;
  private currentImageIndex: number = 0;

  // Actions
  viewReservation(reservation: ReservationChambreResponse): void {
    this.selectedReservationForDetail = reservation;
    this.currentImageIndex = 0; // Reset image index
    this.isReservationDetailModalOpen = true;
    console.log('Voir réservation:', reservation);
  }

  closeReservationDetailModal(): void {
    this.isReservationDetailModalOpen = false;
    this.selectedReservationForDetail = null;
  }

  editReservation(reservation: ReservationChambreResponse): void {
    console.log('Modifier réservation:', reservation);
    // TODO: Implémenter la modification
  }

  cancelReservation(reservation: ReservationChambreResponse): void {
    console.log('Annuler réservation:', reservation);
    // TODO: Implémenter l'annulation
  }

  // Actions pour les réservations de table
  viewReservationTable(reservation: ReservationTableResponse): void {
    console.log('Voir réservation de table:', reservation);
    // TODO: Implémenter la vue détaillée
  }

  confirmReservationTable(reservation: ReservationTableResponse): void {
    Swal.fire({
      title: 'Confirmer la réservation ?',
      html: `
        <div style="text-align: left;">
          <p><strong>Client :</strong> ${reservation.nomClient}</p>
          <p><strong>Restaurant :</strong> ${reservation.etablissementNom}</p>
          <p><strong>Date :</strong> ${this.formatDateSimple(reservation.dateReservation)}</p>
          <p><strong>Heure :</strong> ${reservation.heureReservation}</p>
          <p><strong>Nombre de personnes :</strong> ${reservation.nombrePersonnes}</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, confirmer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        // Préparer la requête de mise à jour avec tous les attributs requis
        const updateRequest: ReservationTableRequest = {
          dateReservation: new Date(reservation.dateReservation),
          heureReservation: reservation.heureReservation,
          nombrePersonnes: reservation.nombrePersonnes,
          nomClient: reservation.nomClient,
          email: reservation.email,
          telephone: reservation.telephone,
          statut: 'CONFIRMEE',
          etablissementTrackingId: reservation.etablissementTrackingId,
          utilisateurTrackingId: reservation.utilisateurTrackingId
        };

        // Appeler le service pour mettre à jour
        this.reservationTableService.updateReservation(reservation.trackingId, updateRequest).subscribe({
          next: (response) => {
            // Envoyer une notification au client
            this.envoyerNotificationClientReservation(reservation);
            
            Swal.fire({
              title: 'Réservation confirmée !',
              html: `
                <p>La réservation de <strong>${reservation.nomClient}</strong> a été confirmée avec succès.</p>
                <p class="text-info">
                  <i class="fas fa-bell me-1"></i>
                  Le client a été notifié de la confirmation.
                </p>
              `,
              icon: 'success',
              confirmButtonColor: '#5143D9',
              confirmButtonText: 'OK'
            });
            
            // Recharger la liste des réservations
            this.loadReservationsTable();
          },
          error: (error) => {
            console.error('Erreur lors de la confirmation de la réservation:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la confirmation de la réservation. Veuillez réessayer.',
              icon: 'error',
              confirmButtonColor: '#d33',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  createFactureTable(reservation: ReservationTableResponse): void {
    Swal.fire({
      title: 'Créer une facture',
      html: `
        <div style="text-align: left; padding: 0 10px;">
          <div style="margin-bottom: 1rem;">
            <p style="margin-bottom: 0.5rem;"><strong>Réservation :</strong></p>
            <p style="margin-bottom: 0.3rem;">${reservation.nomClient}</p>
            <p style="margin-bottom: 0.3rem;">${this.formatDateSimple(reservation.dateReservation)} à ${reservation.heureReservation}</p>
            <p style="margin-bottom: 0;"><i class="fas fa-users" style="margin-right: 8px;"></i>${reservation.nombrePersonnes} personne(s)</p>
          </div>
          
          <div style="margin-bottom: 1rem;">
            <label for="montantTotal" style="display: block; font-weight: bold; margin-bottom: 8px;">Montant total (FCFA) *</label>
            <input type="number" id="montantTotal" class="swal2-input" placeholder="Ex: 25000" min="0" step="1000" style="width: 100%; box-sizing: border-box; margin: 0;">
            <small style="display: block; margin-top: 8px; color: #6c757d; font-size: 12px;">Le client devra payer ce montant pour confirmer la réservation.</small>
          </div>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#5143D9',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Créer la facture',
      cancelButtonText: 'Annuler',
      width: '450px',
      customClass: {
        htmlContainer: 'swal2-html-no-scroll'
      },
      preConfirm: () => {
        const montantTotal = (document.getElementById('montantTotal') as HTMLInputElement)?.value;

        if (!montantTotal || parseFloat(montantTotal) <= 0) {
          Swal.showValidationMessage('Veuillez saisir un montant valide');
          return false;
        }

        return {
          montantTotal: parseFloat(montantTotal)
        };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const factureRequest: FactureReservationTableRequest = {
          montantTotal: result.value.montantTotal,
          estPaye: false, // Pas encore payé, le client devra payer
          modePaiement: '', // Le client choisira le mode de paiement
          reservationTrackingId: reservation.trackingId
        };

        // Appeler le service pour créer la facture
        this.factureReservationTableService.createFactureReservationTable(factureRequest).subscribe({
          next: (response) => {
            Swal.fire({
              title: 'Facture créée !',
              html: `
                <div style="text-align: left;">
                  <p><strong>Facture créée avec succès</strong></p>
                  <ul style="list-style: none; padding-left: 0;">
                    <li>💰 Montant : ${response.montantTotal} FCFA</li>
                    <li>📅 Date d'émission : ${this.formatDateSimple(response.dateEmission)}</li>
                    <li>📧 Client : ${response.nomClient}</li>
                  </ul>
                  <hr>
                  <p class="mt-3">
                    <i class="fas fa-info-circle text-info me-2"></i>
                    <strong>Prochaines étapes :</strong>
                  </p>
                  <ol style="font-size: 14px;">
                    <li>Le client recevra la facture par email</li>
                    <li>Le client choisira son mode de paiement</li>
                    <li>Après paiement, la réservation sera définitivement validée</li>
                  </ol>
                </div>
              `,
              icon: 'success',
              confirmButtonColor: '#5143D9',
              confirmButtonText: 'OK',
              width: '600px'
            });
            
            // Recharger la liste des réservations
            this.loadReservationsTable();
          },
          error: (error) => {
            console.error('Erreur lors de la création de la facture:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la création de la facture. Veuillez réessayer.',
              icon: 'error',
              confirmButtonColor: '#d33',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  editReservationTable(reservation: ReservationTableResponse): void {
    console.log('Modifier réservation de table:', reservation);
    // TODO: Implémenter la modification
  }

  cancelReservationTable(reservation: ReservationTableResponse): void {
    console.log('Annuler réservation de table:', reservation);
    // TODO: Implémenter l'annulation
  }

  // Tracking function pour ngFor
  trackByReservationId(index: number, reservation: ReservationChambreResponse): string {
    return reservation.trackingId;
  }

  trackByReservationTableId(index: number, reservation: ReservationTableResponse): string {
    return reservation.trackingId;
  }

  // Helper method for template
  getMathMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  // Méthodes pour les images et QR code
  getChambreImageUrl(reservation: ReservationChambreResponse | null): string {
    if (!reservation) return 'assets/images/category/directory/01.jpg';
    
    // Priorité aux images directes
    if (reservation.imagesChambre && reservation.imagesChambre.length > 0) {
      return environment.baseUrl + reservation.imagesChambre[0];
    }
    
    // Fallback vers les images de la chambre
    if (reservation.chambres && reservation.chambres.length > 0 && reservation.chambres[0].images && reservation.chambres[0].images.length > 0) {
      return environment.baseUrl + reservation.chambres[0].images[0];
    }
    
    return 'assets/images/category/directory/01.jpg';
  }

  getChambreImages(reservation: ReservationChambreResponse | null): string[] {
    if (!reservation) return [];
    
    // Priorité aux images directes
    if (reservation.imagesChambre && reservation.imagesChambre.length > 0) {
      return reservation.imagesChambre;
    }
    
    // Fallback vers les images de la chambre
    if (reservation.chambres && reservation.chambres.length > 0 && reservation.chambres[0].images) {
      return reservation.chambres[0].images;
    }
    
    return [];
  }

  getImageUrl(imagePath: string): string {
    return environment.baseUrl + imagePath;
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/category/directory/01.jpg';
  }

  showQrCodeModal(): void {
    const modal = document.getElementById('qrCodeModal');
    if (modal) {
      const bsModal = new (window as any).bootstrap.Modal(modal);
      bsModal.show();
    }
  }

  // Méthodes pour la navigation des images
  getCurrentImageIndex(): number {
    return this.currentImageIndex;
  }

  nextImage(totalImages: number): void {
    if (this.currentImageIndex < totalImages - 1) {
      this.currentImageIndex++;
    } else {
      this.currentImageIndex = 0;
    }
  }

  previousImage(totalImages: number): void {
    if (this.currentImageIndex > 0) {
      this.currentImageIndex--;
    } else {
      this.currentImageIndex = totalImages - 1;
    }
  }

  /**
   * Envoie une notification au client lors de la confirmation d'une réservation de table
   */
  private envoyerNotificationClientReservation(reservation: ReservationTableResponse): void {
    const notificationRequest: NotificationRequest = {
      titre: 'Réservation de table confirmée ! ✅',
      message: `Votre réservation de table pour ${reservation.nombrePersonnes} personne(s) le ${this.formatDateSimple(reservation.dateReservation)} à ${reservation.heureReservation} a été confirmée par ${reservation.etablissementNom}. Vous recevrez bientôt une facture à payer.`,
      utilisateur: reservation.utilisateurTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU CLIENT (CONFIRMATION RÉSERVATION) ===');
    console.log('Client:', reservation.utilisateurTrackingId);
    console.log('Réservation:', reservation.trackingId);
    console.log('Établissement:', reservation.etablissementNom);
    console.log('Date:', reservation.dateReservation);
    console.log('Heure:', reservation.heureReservation);
    console.log('Personnes:', reservation.nombrePersonnes);
    console.log('=============================================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification de confirmation de réservation envoyée au client:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification de confirmation au client:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }
}
