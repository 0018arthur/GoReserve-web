import { Component, OnInit } from '@angular/core';
import { EtablissementResponse } from '../../models/EtablissementResponse';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { AuthService } from '../../services/auth/auth';

@Component({
  selector: 'app-mes-etablissements',
  standalone: false,
  templateUrl: './mes-etablissements.html',
  styleUrl: './mes-etablissements.css'
})
export class MesEtablissements implements OnInit {
  etablissements: EtablissementResponse[] = [];
  hotels: EtablissementResponse[] = [];
  restaurants: EtablissementResponse[] = [];
  isLoading: boolean = true;
  gerantTrackingId: string = '';

  constructor(
    private etablissementService: EtablissementService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getStoredUser();
    if (user) {
      this.gerantTrackingId = user.trackingId;
      this.loadEtablissements();
    } else {
      console.log("Aucun utilisateur connecté.");
    }
  }

  loadEtablissements(): void {
    this.isLoading = true;
    this.etablissementService.getEtablissementByGerantTrackingId(this.gerantTrackingId).subscribe({
      next: (etablissements) => {
        // Les établissements du gérant connecté
        this.etablissements = etablissements;
         
        // Séparer par type
        this.isLoading = false;
        console.log("Établissements chargés :", this.etablissements);
      },
      error: (error) => {
        console.error("Erreur lors du chargement des établissements :", error);
        this.isLoading = false;
      }
    });
  }

  get hotelsAll(): any[] {
    return this.hotels = this.etablissements.filter(etab => etab.type === 'HOTEL');
  }

  get restaurantsAll(): any[] {
    return this.restaurants = this.etablissements.filter(etab => etab.type === 'RESTAURANT');
  }

  deleteEtablissement(trackingId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet établissement ?')) {
      this.etablissementService.deleteEtablissement(trackingId).subscribe({
        next: () => {
          console.log("Établissement supprimé avec succès");
          this.loadEtablissements(); // Recharger la liste
        },
        error: (error) => {
          console.error("Erreur lors de la suppression :", error);
        }
      });
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'ACTIF':
        return 'badge bg-success';
      case 'EN_ATTENTE':
        return 'badge bg-warning';
      case 'DESACTIVE':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'ACTIF':
        return 'Actif';
      case 'EN_ATTENTE':
        return 'En attente';
      case 'DESACTIVE':
        return 'Désactivé';
      default:
        return status;
    }
  }
}
