import { Component, OnInit } from '@angular/core';
import { CommandeService } from '../../services/commande/commande';
import { CommandeResponse } from '../../models/CommandeResponse';
import { AuthService } from '../../services/auth/auth';
import { Utilisateur } from '../../models/Utilisateur';
import { PanierApiService } from '../../services/panier-api/panier-api.service';
import { PanierResponse } from '../../models/PanierResponse';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-mes-commandes',
  standalone: false,
  templateUrl: './mes-commandes.html',
  styleUrl: './mes-commandes.css'
})
export class MesCommandes implements OnInit {
  commandes: CommandeResponse[] = [];
  commandesFiltrees: CommandeResponse[] = [];
  isLoading = false;
  currentUser: Utilisateur | null = null;
  filtreStatut: string = 'TOUS';
  commandeSelectionnee: CommandeResponse | null = null;
  panierDetails: PanierResponse | null = null;
  isLoadingDetails = false;

  constructor(
    private commandeService: CommandeService,
    private authService: AuthService,
    private panierApiService: PanierApiService
  ) {}

  ngOnInit(): void {
    // Récupérer l'utilisateur connecté
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.chargerCommandes();
      }
    });
  }

  chargerCommandes(): void {
    this.isLoading = true;
    this.commandeService.getCommandes().subscribe({
      next: (commandes) => {
        // Filtrer uniquement les commandes de l'utilisateur connecté
        this.commandes = commandes
          .filter(cmd => cmd.nomUtilisateur === this.currentUser?.nom && 
                         cmd.prenomUtilisateur === this.currentUser?.prenom)
          .sort((a, b) => {
            // Trier par date décroissante (plus récent en premier)
            return new Date(b.dateHeureCommande).getTime() - new Date(a.dateHeureCommande).getTime();
          });
        this.commandesFiltrees = this.commandes;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des commandes:', error);
        this.isLoading = false;
        Swal.fire({
          title: 'Erreur',
          text: 'Impossible de charger vos commandes.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  filtrerParStatut(statut: string): void {
    this.filtreStatut = statut;
    if (statut === 'TOUS') {
      this.commandesFiltrees = this.commandes;
    } else {
      this.commandesFiltrees = this.commandes.filter(cmd => cmd.statut === statut);
    }
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'badge bg-warning text-dark';
      case 'EN_PREPARATION':
        return 'badge bg-info';
      case 'EXPEDIEE':
        return 'badge bg-primary';
      case 'LIVREE':
        return 'badge bg-success';
      case 'ANNULEE':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  getStatutTexte(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'En attente';
      case 'EN_PREPARATION':
        return 'En préparation';
      case 'EXPEDIEE':
        return 'En route';
      case 'LIVREE':
        return 'Livrée';
      case 'ANNULEE':
        return 'Annulée';
      default:
        return statut;
    }
  }

  getStatutIcone(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'bi-clock-history';
      case 'EN_PREPARATION':
        return 'bi-basket2';
      case 'EXPEDIEE':
        return 'bi-truck';
      case 'LIVREE':
        return 'bi-check-circle';
      case 'ANNULEE':
        return 'bi-x-circle';
      default:
        return 'bi-question-circle';
    }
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

  annulerCommande(trackingId: string): void {
    Swal.fire({
      title: 'Annuler la commande ?',
      text: 'Êtes-vous sûr de vouloir annuler cette commande ? Cette action est irréversible.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, annuler',
      cancelButtonText: 'Non'
    }).then((result) => {
      if (result.isConfirmed) {
        this.annulerCommandeAPI(trackingId);
      }
    });
  }

  private annulerCommandeAPI(trackingId: string): void {
    // Créer la requête de mise à jour pour annuler la commande
    const commandeRequest = {
      statut: 'ANNULEE',
      adresseLivraison: '', // Sera récupéré depuis la commande existante
      modePaiement: '', // Sera récupéré depuis la commande existante
      prixTotal: 0, // Sera récupéré depuis la commande existante
      utilisateurTrackingId: this.currentUser?.trackingId || '',
      panierTrackingId: '' // Sera récupéré depuis la commande existante
    };

    // D'abord, récupérer les détails de la commande pour avoir toutes les informations
    this.commandeService.getCommandeById(trackingId).subscribe({
      next: (commande) => {
        // Mettre à jour la requête avec les données de la commande existante
        commandeRequest.adresseLivraison = commande.adresseLivraison;
        commandeRequest.modePaiement = commande.modePaiement;
        commandeRequest.prixTotal = commande.prixTotal;
        commandeRequest.panierTrackingId = commande.panierTrackingId;

        // Appeler l'API pour mettre à jour le statut
        this.commandeService.updateCommande(trackingId, commandeRequest).subscribe({
          next: (response) => {
            console.log('Commande annulée avec succès:', response);
            
            // Mettre à jour la commande dans la liste locale
            const index = this.commandes.findIndex(cmd => cmd.trackingId === trackingId);
            if (index !== -1) {
              this.commandes[index].statut = 'ANNULEE';
              // Recharger la liste pour s'assurer que les filtres sont appliqués
              this.filtrerParStatut(this.filtreStatut);
            }

            Swal.fire({
              title: 'Commande annulée !',
              text: 'Votre commande a été annulée avec succès.',
              icon: 'success',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de l\'annulation de la commande:', error);
            
            let errorMessage = 'Une erreur est survenue lors de l\'annulation de votre commande.';
            
            if (error.status === 403) {
              errorMessage = 'Vous n\'êtes pas autorisé à annuler cette commande.';
            } else if (error.status === 400) {
              errorMessage = 'Impossible d\'annuler cette commande. Elle est peut-être déjà en cours de préparation.';
            } else if (error.status === 404) {
              errorMessage = 'Commande non trouvée.';
            } else if (error.status === 500) {
              errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
            }
            
            Swal.fire({
              title: 'Erreur lors de l\'annulation',
              text: errorMessage,
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors de la récupération de la commande:', error);
        Swal.fire({
          title: 'Erreur',
          text: 'Impossible de récupérer les détails de la commande.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  afficherDetails(commande: CommandeResponse): void {
    this.commandeSelectionnee = commande;
    this.isLoadingDetails = true;
    this.panierDetails = null;

    // Récupérer les détails du panier
    this.panierApiService.getPanierById(commande.panierTrackingId).subscribe({
      next: (panier) => {
        this.panierDetails = panier;
        this.isLoadingDetails = false;
        // Ouvrir la modale via Bootstrap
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

  calculerSousTotal(): number {
    if (!this.panierDetails || !this.panierDetails.items) return 0;
    return this.panierDetails.items.reduce((total, item) => total + (item.prix * item.quantite), 0);
  }

  calculerFraisLivraison(): number {
    if (!this.commandeSelectionnee) return 0;
    const sousTotal = this.calculerSousTotal();
    return this.commandeSelectionnee.prixTotal - sousTotal;
  }
}

