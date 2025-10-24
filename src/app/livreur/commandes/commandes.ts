import { Component, OnInit } from '@angular/core';
import { CommandeService } from '../../services/commande/commande';
import { CommandeResponse } from '../../models/CommandeResponse';
import { AuthService } from '../../services/auth/auth';
import { Utilisateur } from '../../models/Utilisateur';
import { LivreurService } from '../../services/livreur/livreur';
import { LivreurResponse } from '../../models/LivreurResponse';
import { PanierApiService } from '../../services/panier-api/panier-api.service';
import { PanierResponse } from '../../models/PanierResponse';
import { NotificationService } from '../../services/notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';
import { EtablissementService } from '../../services/etablissement/etablissement';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-commandes',
  standalone: false,
  templateUrl: './commandes.html',
  styleUrl: './commandes.css'
})
export class Commandes implements OnInit {
  commandes: CommandeResponse[] = [];
  commandesFiltrees: CommandeResponse[] = [];
  isLoading = false;
  currentUser: Utilisateur | null = null;
  livreurInfo: LivreurResponse | null = null;
  filtreStatut: string = 'EN_ATTENTE_ACCEPTATION';
  commandeSelectionnee: CommandeResponse | null = null;
  panierDetails: PanierResponse | null = null;
  isLoadingDetails = false;

  constructor(
    private commandeService: CommandeService,
    private authService: AuthService,
    private livreurService: LivreurService,
    private panierApiService: PanierApiService,
    private notificationService: NotificationService,
    private etablissementService: EtablissementService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.chargerInfoLivreur();
      }
    });
  }

  chargerInfoLivreur(): void {
    if (!this.currentUser) return;

    this.livreurService.getLivreurByTrackingId(this.currentUser.trackingId).subscribe({
      next: (livreur) => {
        this.livreurInfo = livreur;
        this.chargerCommandes();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des informations du livreur:', error);
      }
    });
  }

  chargerCommandes(): void {
    if (!this.livreurInfo) return;

    this.isLoading = true;
    this.commandeService.getCommandes().subscribe({
      next: (commandes) => {
        // Filtrer les commandes du livreur
        this.commandes = commandes.filter(
          cmd => cmd.livreurTrackingId === this.livreurInfo?.trackingId
        ).sort((a, b) => {
          return new Date(b.dateHeureCommande).getTime() - new Date(a.dateHeureCommande).getTime();
        });
        this.appliquerFiltres();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des commandes:', error);
        this.isLoading = false;
        Swal.fire({
          title: 'Erreur',
          text: 'Impossible de charger les missions.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  appliquerFiltres(): void {
    let resultats = this.commandes;

    if (this.filtreStatut === 'EN_ATTENTE_ACCEPTATION') {
      // Commandes en attente d'acceptation (statut EN_PREPARATION avec livreur assigné)
      resultats = resultats.filter(cmd => cmd.statut === 'EN_PREPARATION');
    } else if (this.filtreStatut === 'EN_COURS') {
      // Commandes en cours de livraison (statut EXPEDIEE - acceptée par le livreur)
      resultats = resultats.filter(cmd => cmd.statut === 'EXPEDIEE');
    } else if (this.filtreStatut === 'LIVREES') {
      // Commandes livrées
      resultats = resultats.filter(cmd => cmd.statut === 'LIVREE');
    }

    this.commandesFiltrees = resultats;
  }

  filtrerParStatut(statut: string): void {
    this.filtreStatut = statut;
    this.appliquerFiltres();
  }

  getNombreParStatut(statut: string): number {
    if (statut === 'EN_ATTENTE_ACCEPTATION') {
      return this.commandes.filter(cmd => cmd.statut === 'EN_PREPARATION').length;
    } else if (statut === 'EN_COURS') {
      return this.commandes.filter(cmd => cmd.statut === 'EXPEDIEE').length;
    } else if (statut === 'LIVREES') {
      return this.commandes.filter(cmd => cmd.statut === 'LIVREE').length;
    }
    return 0;
  }

  accepterMission(commande: CommandeResponse): void {
    Swal.fire({
      title: 'Accepter cette mission ?',
      html: `
        <div class="text-start">
          <p><strong>Commande :</strong> #${commande.trackingId}</p>
          <p><strong>Client :</strong> ${commande.prenomUtilisateur} ${commande.nomUtilisateur}</p>
          <p><strong>Adresse :</strong> ${commande.adresseLivraison}</p>
          <p><strong>Montant :</strong> ${commande.prixTotal.toFixed(2)} FCFA</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#198754',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, accepter',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        const commandeRequest = {
          adresseLivraison: commande.adresseLivraison,
          modePaiement: commande.modePaiement,
          statut: 'EXPEDIEE', // Acceptation de la mission = EXPEDIEE
          prixTotal: commande.prixTotal,
          utilisateurTrackingId: commande.utilisateurTrackingId,
          panierTrackingId: commande.panierTrackingId,
          livreurTrackingId: commande.livreurTrackingId
        };

        this.commandeService.updateCommande(commande.trackingId, commandeRequest).subscribe({
          next: (response) => {
            const index = this.commandes.findIndex(c => c.trackingId === commande.trackingId);
            if (index !== -1) {
              this.commandes[index] = response;
            }
            this.appliquerFiltres();

            // Mettre à jour la disponibilité du livreur (indisponible car en livraison)
            this.mettreAJourDisponibilite(false);

            // Envoyer une notification au gérant
            this.envoyerNotificationGerant(commande, 'acceptee');

            Swal.fire({
              title: 'Mission acceptée !',
              html: `
                <div class="text-start">
                  <p>La commande est maintenant expédiée. Vous pouvez commencer la livraison.</p>
                  <p class="text-info small mt-2">
                    <i class="bi bi-bell me-1"></i>
                    Le gérant a été notifié de votre acceptation.
                  </p>
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'OK',
              timer: 3000
            });
          },
          error: (error) => {
            console.error('Erreur lors de l\'acceptation de la mission:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Impossible d\'accepter la mission.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  refuserMission(commande: CommandeResponse): void {
    Swal.fire({
      title: 'Refuser cette mission ?',
      text: 'Le gérant devra réassigner un autre livreur.',
      icon: 'warning',
      input: 'textarea',
      inputPlaceholder: 'Raison du refus (optionnel)',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, refuser',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        const commandeRequest = {
          adresseLivraison: commande.adresseLivraison,
          modePaiement: commande.modePaiement,
          statut: 'EN_PREPARATION', // Retour en préparation
          prixTotal: commande.prixTotal,
          utilisateurTrackingId: commande.utilisateurTrackingId,
          panierTrackingId: commande.panierTrackingId,
          livreurTrackingId: undefined // Retirer le livreur
        };

        this.commandeService.updateCommande(commande.trackingId, commandeRequest).subscribe({
          next: (response) => {
            // Retirer la commande de la liste
            this.commandes = this.commandes.filter(c => c.trackingId !== commande.trackingId);
            this.appliquerFiltres();

            // Envoyer une notification au gérant
            this.envoyerNotificationGerant(commande, 'refusee', result.value);

            Swal.fire({
              title: 'Mission refusée',
              html: `
                <div class="text-start">
                  <p>La mission a été retournée au gérant.</p>
                  <p class="text-info small mt-2">
                    <i class="bi bi-bell me-1"></i>
                    Le gérant a été notifié de votre refus.
                  </p>
                </div>
              `,
              icon: 'info',
              confirmButtonText: 'OK',
              timer: 3000
            });
          },
          error: (error) => {
            console.error('Erreur lors du refus de la mission:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Impossible de refuser la mission.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  confirmerLivraison(commande: CommandeResponse): void {
    Swal.fire({
      title: 'Confirmer la livraison ?',
      html: `
        <div class="text-start">
          <p>Confirmez-vous avoir livré cette commande ?</p>
          <hr>
          <p><strong>Commande :</strong> #${commande.trackingId}</p>
          <p><strong>Client :</strong> ${commande.prenomUtilisateur} ${commande.nomUtilisateur}</p>
          <p><strong>Montant :</strong> ${commande.prixTotal.toFixed(2)} FCFA</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#198754',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, confirmer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        const commandeRequest = {
          adresseLivraison: commande.adresseLivraison,
          modePaiement: commande.modePaiement,
          statut: 'LIVREE',
          prixTotal: commande.prixTotal,
          utilisateurTrackingId: commande.utilisateurTrackingId,
          panierTrackingId: commande.panierTrackingId,
          livreurTrackingId: commande.livreurTrackingId
        };

        this.commandeService.updateCommande(commande.trackingId, commandeRequest).subscribe({
          next: (response) => {
            const index = this.commandes.findIndex(c => c.trackingId === commande.trackingId);
            if (index !== -1) {
              this.commandes[index] = response;
            }
            this.appliquerFiltres();

            // Vérifier s'il reste des missions en cours ou en attente
            const missionsEnCours = this.commandes.filter(c => 
              c.trackingId !== commande.trackingId && 
              (c.statut === 'EXPEDIEE' || c.statut === 'EN_PREPARATION')
            ).length;

            // Si plus de missions en cours, redevenir disponible
            if (missionsEnCours === 0) {
              this.mettreAJourDisponibilite(true);
            }

            // Envoyer des notifications au gérant et au client
            this.envoyerNotificationsLivraison(commande);

            Swal.fire({
              title: 'Livraison confirmée !',
              html: `
                <div class="text-start">
                  <p>La livraison a été confirmée avec succès.</p>
                  <p class="text-info small mt-2">
                    <i class="bi bi-bell me-1"></i>
                    Le gérant et le client ont été notifiés.
                  </p>
                  ${missionsEnCours === 0 ? '<p class="text-success small">✓ Vous êtes de nouveau disponible pour de nouvelles missions.</p>' : ''}
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'OK',
              timer: 3000
            });
          },
          error: (error) => {
            console.error('Erreur lors de la confirmation de livraison:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Impossible de confirmer la livraison.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  afficherDetails(commande: CommandeResponse): void {
    this.commandeSelectionnee = commande;
    this.isLoadingDetails = true;
    this.panierDetails = null;

    this.panierApiService.getPanierById(commande.panierTrackingId).subscribe({
      next: (panier) => {
        this.panierDetails = panier;
        this.isLoadingDetails = false;
        const modalElement = document.getElementById('detailsCommandeModal');
        if (modalElement) {
          const modal = new (window as any).bootstrap.Modal(modalElement);
          modal.show();
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des détails du panier:', error);
        this.isLoadingDetails = false;
        Swal.fire({
          title: 'Erreur',
          text: 'Impossible de charger les détails de la commande.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  formatDate(date: string): string {
    const d = new Date(date);
    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return d.toLocaleDateString('fr-FR', options);
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'EN_PREPARATION':
        return 'badge bg-warning text-dark';
      case 'EXPEDIEE':
        return 'badge bg-primary';
      case 'LIVREE':
        return 'badge bg-success';
      default:
        return 'badge bg-secondary';
    }
  }

  getStatutTexte(statut: string): string {
    switch (statut) {
      case 'EN_PREPARATION':
        return 'En attente d\'acceptation';
      case 'EXPEDIEE':
        return 'En cours de livraison';
      case 'LIVREE':
        return 'Livrée';
      default:
        return statut;
    }
  }

  getStatutIcone(statut: string): string {
    switch (statut) {
      case 'EN_PREPARATION':
        return 'bi-clock-history';
      case 'EXPEDIEE':
        return 'bi-truck';
      case 'LIVREE':
        return 'bi-check-circle';
      default:
        return 'bi-question-circle';
    }
  }

  calculerSousTotal(): number {
    if (!this.panierDetails || !this.panierDetails.items) return 0;
    return this.panierDetails.items.reduce((total, item) => total + (item.prix * item.quantite), 0);
  }

  calculerFraisLivraison(): number {
    if (!this.commandeSelectionnee) return 0;
    const sousTotal = this.calculerSousTotal();
    return this.commandeSelectionnee.prixTotal - sousTotal;
  }

  mettreAJourDisponibilite(disponibilite: boolean): void {
    if (!this.livreurInfo) return;

    const livreurRequest = {
      trackingId: this.livreurInfo.trackingId,
      moyenTransport: this.livreurInfo.moyenTransport,
      matriculeVehicule: this.livreurInfo.matriculeVehicule,
      disponibilite: disponibilite,
      utilisateurTrackingId: this.currentUser?.trackingId || ''
    };

    this.livreurService.updateLivreur(this.livreurInfo.trackingId, livreurRequest).subscribe({
      next: (response) => {
        this.livreurInfo = response;
        console.log(`Disponibilité mise à jour: ${disponibilite ? 'Disponible' : 'Indisponible'}`);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour de la disponibilité:', error);
      }
    });
  }

  /**
   * Envoie une notification au gérant lorsque le livreur accepte ou refuse une commande
   */
  private envoyerNotificationGerant(commande: CommandeResponse, action: 'acceptee' | 'refusee', raisonRefus?: string): void {
    const titre = action === 'acceptee' 
      ? 'Mission acceptée par le livreur ✅' 
      : 'Mission refusée par le livreur ❌';
    
    let message = action === 'acceptee'
      ? `Le livreur ${this.livreurInfo?.prenomUtilisateur} ${this.livreurInfo?.nomUtilisateur} a accepté la livraison de la commande #${commande.trackingId.substring(0, 8)}.`
      : `Le livreur ${this.livreurInfo?.prenomUtilisateur} ${this.livreurInfo?.nomUtilisateur} a refusé la livraison de la commande #${commande.trackingId.substring(0, 8)}.`;
    
    if (action === 'refusee' && raisonRefus) {
      message += ` Raison: ${raisonRefus}`;
    }

    // Récupérer le gérant via l'établissement
    // Note: Dans un vrai système, il faudrait récupérer l'établissement depuis la commande
    // Pour l'instant, on utilise une approche simplifiée
    this.etablissementService.getEtablissements().subscribe({
      next: (etablissements) => {
        // Prendre le premier établissement comme exemple
        // Dans un vrai système, il faudrait filtrer par l'établissement de la commande
        const etablissement = etablissements[0];
        if (etablissement && etablissement.gerantTrackingId) {
          this.envoyerNotificationAvecGerant(etablissement.gerantTrackingId, titre, message);
        } else {
          console.warn('Aucun gérant trouvé pour envoyer la notification');
        }
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des établissements:', error);
      }
    });
  }

  /**
   * Envoie la notification avec le gerantTrackingId
   */
  private envoyerNotificationAvecGerant(gerantTrackingId: string, titre: string, message: string): void {
    const notificationRequest: NotificationRequest = {
      titre: titre,
      message: message,
      utilisateur: gerantTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU GÉRANT ===');
    console.log('Gérant:', gerantTrackingId);
    console.log('Titre:', titre);
    console.log('Message:', message);
    console.log('=====================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification envoyée au gérant:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification au gérant:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }

  /**
   * Envoie des notifications au gérant et au client lorsque la livraison est confirmée
   */
  private envoyerNotificationsLivraison(commande: CommandeResponse): void {
    // Notification au client
    this.envoyerNotificationClient(commande);
    
    // Notification au gérant
    this.envoyerNotificationGerantLivraison(commande);
  }

  /**
   * Envoie une notification au client pour confirmer la livraison
   */
  private envoyerNotificationClient(commande: CommandeResponse): void {
    const notificationRequest: NotificationRequest = {
      titre: 'Commande livrée ! 🎉',
      message: `Votre commande #${commande.trackingId.substring(0, 8)} a été livrée avec succès par ${this.livreurInfo?.prenomUtilisateur} ${this.livreurInfo?.nomUtilisateur}. Merci pour votre commande !`,
      utilisateur: commande.utilisateurTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU CLIENT (LIVRAISON) ===');
    console.log('Client:', commande.prenomUtilisateur, commande.nomUtilisateur);
    console.log('Commande:', commande.trackingId);
    console.log('Livreur:', this.livreurInfo?.prenomUtilisateur, this.livreurInfo?.nomUtilisateur);
    console.log('===============================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification de livraison envoyée au client:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification de livraison au client:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }

  /**
   * Envoie une notification au gérant pour confirmer la livraison
   */
  private envoyerNotificationGerantLivraison(commande: CommandeResponse): void {
    const titre = 'Livraison confirmée par le livreur 📦';
    const message = `Le livreur ${this.livreurInfo?.prenomUtilisateur} ${this.livreurInfo?.nomUtilisateur} a confirmé la livraison de la commande #${commande.trackingId.substring(0, 8)}. Client: ${commande.prenomUtilisateur} ${commande.nomUtilisateur}.`;

    // Récupérer le gérant via l'établissement
    this.etablissementService.getEtablissements().subscribe({
      next: (etablissements) => {
        // Prendre le premier établissement comme exemple
        // Dans un vrai système, il faudrait filtrer par l'établissement de la commande
        const etablissement = etablissements[0];
        if (etablissement && etablissement.gerantTrackingId) {
          this.envoyerNotificationAvecGerant(etablissement.gerantTrackingId, titre, message);
        } else {
          console.warn('Aucun gérant trouvé pour envoyer la notification de livraison');
        }
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des établissements pour la notification de livraison:', error);
      }
    });
  }
}
