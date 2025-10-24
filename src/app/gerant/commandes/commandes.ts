import { Component, OnInit } from '@angular/core';
import { CommandeService } from '../../services/commande/commande';
import { CommandeResponse } from '../../models/CommandeResponse';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { EtablissementResponse } from '../../models/EtablissementResponse';
import { AuthService } from '../../services/auth/auth';
import { Utilisateur } from '../../models/Utilisateur';
import { PanierApiService } from '../../services/panier-api/panier-api.service';
import { PanierResponse } from '../../models/PanierResponse';
import { LivreurService } from '../../services/livreur/livreur';
import { LivreurResponse } from '../../models/LivreurResponse';
import { NotificationService } from '../../services/notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-commandes-gerant',
  standalone: false,
  templateUrl: './commandes.html',
  styleUrl: './commandes.css'
})
export class CommandesGerant implements OnInit {
  commandes: CommandeResponse[] = [];
  commandesFiltrees: CommandeResponse[] = [];
  etablissements: EtablissementResponse[] = [];
  livreurs: LivreurResponse[] = [];
  isLoading = false;
  currentUser: Utilisateur | null = null;
  filtreStatut: string = 'TOUS';
  filtreEtablissement: string = 'TOUS';
  commandeSelectionnee: CommandeResponse | null = null;
  panierDetails: PanierResponse | null = null;
  isLoadingDetails = false;

  constructor(
    private commandeService: CommandeService,
    private etablissementService: EtablissementService,
    private authService: AuthService,
    private panierApiService: PanierApiService,
    private livreurService: LivreurService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    // Récupérer l'utilisateur connecté
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.chargerEtablissements();
        this.chargerCommandes();
        this.chargerLivreurs();
      }
    });
  }

  chargerLivreurs(): void {
    this.livreurService.getLivreurs().subscribe({
      next: (livreurs) => {
        // Charger tous les livreurs et trier par disponibilité (disponibles en premier)
        this.livreurs = livreurs.sort((a, b) => {
          if (a.disponibilite && !b.disponibilite) return -1;
          if (!a.disponibilite && b.disponibilite) return 1;
          return 0;
        });
      },
      error: (error) => {
        console.error('Erreur lors du chargement des livreurs:', error);
      }
    });
  }

  chargerEtablissements(): void {
    this.etablissementService.getEtablissements().subscribe({
      next: (etablissements) => {
        // Filtrer les établissements du gérant connecté
        this.etablissements = etablissements.filter(
          etab => etab.gerantTrackingId === this.currentUser?.trackingId
        );
      },
      error: (error) => {
        console.error('Erreur lors du chargement des établissements:', error);
      }
    });
  }

  chargerCommandes(): void {
    this.isLoading = true;
    this.commandeService.getCommandes().subscribe({
      next: (commandes) => {
        // Filtrer les commandes des établissements du gérant
        // Pour l'instant, on affiche toutes les commandes
        // TODO: Filtrer par établissement quand l'API le permettra
        this.commandes = commandes.sort((a, b) => {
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
          text: 'Impossible de charger les commandes.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  appliquerFiltres(): void {
    let resultats = this.commandes;

    // Filtre par statut
    if (this.filtreStatut !== 'TOUS') {
      resultats = resultats.filter(cmd => cmd.statut === this.filtreStatut);
    }

    // Filtre par établissement (si nécessaire)
    // TODO: Implémenter quand l'API retournera l'établissement

    this.commandesFiltrees = resultats;
  }

  filtrerParStatut(statut: string): void {
    this.filtreStatut = statut;
    this.appliquerFiltres();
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

  changerStatut(commande: CommandeResponse, nouveauStatut: string): void {
    Swal.fire({
      title: 'Changer le statut ?',
      text: `Voulez-vous changer le statut en "${this.getStatutTexte(nouveauStatut)}" ?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0d6efd',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, changer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        // Préparer la requête de mise à jour avec TOUS les champs requis par le backend
        const commandeRequest = {
          adresseLivraison: commande.adresseLivraison,
          modePaiement: commande.modePaiement, // Utiliser le mode de paiement existant
          statut: nouveauStatut, // Le nouveau statut
          prixTotal: commande.prixTotal,
          utilisateurTrackingId: commande.utilisateurTrackingId, // Requis par le backend
          panierTrackingId: commande.panierTrackingId // Requis par le backend
        };

        console.log('Mise à jour du statut de la commande:', commandeRequest);

        // Mettre à jour le statut via l'API
        this.commandeService.updateCommande(commande.trackingId, commandeRequest).subscribe({
          next: (response) => {
            // Mettre à jour localement
            const index = this.commandes.findIndex(c => c.trackingId === commande.trackingId);
            if (index !== -1) {
              this.commandes[index].statut = nouveauStatut;
            }
            this.appliquerFiltres();

            // Envoyer une notification au client si le statut passe à EN_PREPARATION
            if (nouveauStatut === 'EN_PREPARATION') {
              this.envoyerNotificationClient(commande);
            }

            Swal.fire({
              title: 'Statut mis à jour !',
              html: `
                <div class="text-start">
                  <p>Le statut de la commande a été changé avec succès.</p>
                  <hr>
                  <p><strong>Nouveau statut :</strong> <span class="text-success">${this.getStatutTexte(nouveauStatut)}</span></p>
                  ${nouveauStatut === 'EN_PREPARATION' ? '<p class="text-info small mt-2"><i class="bi bi-bell me-1"></i>Une notification a été envoyée au client.</p>' : ''}
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'OK',
              timer: 3000
            });
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour du statut:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Impossible de mettre à jour le statut de la commande.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  getNombreParStatut(statut: string): number {
    if (statut === 'TOUS') {
      return this.commandes.length;
    }
    return this.commandes.filter(cmd => cmd.statut === statut).length;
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

  attribuerLivreur(commande: CommandeResponse): void {
    // Vérifier s'il y a des livreurs
    if (this.livreurs.length === 0) {
      Swal.fire({
        title: 'Aucun livreur',
        text: 'Il n\'y a actuellement aucun livreur enregistré dans le système.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
      return;
    }

    // Vérifier s'il y a des livreurs disponibles
    const livreursDisponibles = this.livreurs.filter(l => l.disponibilite).length;
    if (livreursDisponibles === 0) {
      Swal.fire({
        title: 'Aucun livreur disponible',
        html: `
          <div class="text-start">
            <p>Tous les livreurs sont actuellement occupés.</p>
            <p class="text-muted small">Vous pouvez quand même attribuer un livreur occupé qui pourra accepter la mission après sa livraison en cours.</p>
          </div>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#0d6efd',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Continuer',
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
          this.afficherSelectionLivreur(commande);
        }
      });
      return;
    }

    this.afficherSelectionLivreur(commande);
  }

  afficherSelectionLivreur(commande: CommandeResponse): void {
    // Créer les options pour le select avec indication de disponibilité
    const livreursOptions: { [key: string]: string } = {};
    this.livreurs.forEach(livreur => {
      const disponibilite = livreur.disponibilite ? '✓ Disponible' : '⚠️ Occupé';
      livreursOptions[livreur.trackingId] = `${livreur.prenomUtilisateur} ${livreur.nomUtilisateur} - ${livreur.moyenTransport} (${disponibilite})`;
    });

    Swal.fire({
      title: 'Attribuer un livreur',
      html: `
        <div class="text-start">
          <p><strong>Commande :</strong> #${commande.trackingId}</p>
          <p><strong>Client :</strong> ${commande.prenomUtilisateur} ${commande.nomUtilisateur}</p>
          <p><strong>Adresse :</strong> ${commande.adresseLivraison}</p>
        </div>
      `,
      input: 'select',
      inputOptions: livreursOptions,
      inputPlaceholder: 'Sélectionnez un livreur',
      showCancelButton: true,
      confirmButtonColor: '#0d6efd',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Attribuer',
      cancelButtonText: 'Annuler',
      inputValidator: (value) => {
        return new Promise((resolve) => {
          if (value) {
            resolve(undefined);
          } else {
            resolve('Veuillez sélectionner un livreur');
          }
        });
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const livreurTrackingId = result.value;

        // Préparer la requête de mise à jour
        const commandeRequest = {
          adresseLivraison: commande.adresseLivraison,
          modePaiement: commande.modePaiement,
          statut: 'EN_PREPARATION', // Le statut reste EN_PREPARATION jusqu'à acceptation du livreur
          prixTotal: commande.prixTotal,
          utilisateurTrackingId: commande.utilisateurTrackingId,
          panierTrackingId: commande.panierTrackingId,
          livreurTrackingId: livreurTrackingId
        };

        // Mettre à jour la commande
        this.commandeService.updateCommande(commande.trackingId, commandeRequest).subscribe({
          next: (response) => {
            // Mettre à jour localement
            const index = this.commandes.findIndex(c => c.trackingId === commande.trackingId);
            if (index !== -1) {
              this.commandes[index] = response;
            }
            this.appliquerFiltres();

            // Rafraîchir la liste des livreurs pour mettre à jour leur disponibilité
            this.chargerLivreurs();

            const livreur = this.livreurs.find(l => l.trackingId === livreurTrackingId);

            // Envoyer une notification au livreur
            if (livreur) {
              this.envoyerNotificationLivreur(commande, livreur);
            }

            Swal.fire({
              title: 'Livreur attribué !',
              html: `
                <div class="text-start">
                  <p>Le livreur a été attribué avec succès.</p>
                  <hr>
                  <p><strong>Livreur :</strong> ${livreur?.prenomUtilisateur} ${livreur?.nomUtilisateur}</p>
                  <p><strong>Transport :</strong> ${livreur?.moyenTransport}</p>
                  <p class="text-info small mt-2">
                    <i class="bi bi-bell me-1"></i>
                    Une notification a été envoyée au livreur.
                  </p>
                  <p class="text-warning small mt-2">
                    <i class="bi bi-info-circle me-1"></i>
                    La commande sera expédiée une fois que le livreur aura accepté la mission.
                  </p>
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'OK',
              timer: 5000
            });
          },
          error: (error) => {
            console.error('Erreur lors de l\'attribution du livreur:', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Impossible d\'attribuer le livreur à la commande.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  /**
   * Envoie une notification au client lorsque sa commande passe en préparation
   */
  private envoyerNotificationClient(commande: CommandeResponse): void {
    const notificationRequest: NotificationRequest = {
      titre: 'Commande en préparation 🍳',
      message: `Votre commande #${commande.trackingId.substring(0, 8)} est maintenant en cours de préparation. Elle sera prête dans 15-30 minutes.`,
      utilisateur: commande.utilisateurTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU CLIENT ===');
    console.log('Client :', commande.prenomUtilisateur, commande.nomUtilisateur);
    console.log('Commande :', commande.trackingId);
    console.log('Statut : EN_PREPARATION');
    console.log('=====================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification envoyée au client:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification au client:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }

  /**
   * Envoie une notification au livreur lorsqu'une commande lui est attribuée
   */
  private envoyerNotificationLivreur(commande: CommandeResponse, livreur: LivreurResponse): void {
    const notificationRequest: NotificationRequest = {
      titre: 'Nouvelle livraison assignée 🚚',
      message: `Vous avez été assigné à la livraison de la commande #${commande.trackingId.substring(0, 8)}. Client: ${commande.prenomUtilisateur} ${commande.nomUtilisateur}. Adresse: ${commande.adresseLivraison}`,
      utilisateur: livreur.utilisateurTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU LIVREUR ===');
    console.log('Livreur :', livreur.prenomUtilisateur, livreur.nomUtilisateur);
    console.log('Commande :', commande.trackingId);
    console.log('Client :', commande.prenomUtilisateur, commande.nomUtilisateur);
    console.log('Adresse :', commande.adresseLivraison);
    console.log('=====================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification envoyée au livreur:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification au livreur:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }
}

