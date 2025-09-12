import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth/auth';
import { Utilisateur } from '../../../models/Utilisateur';
import { RegisterUserRequest } from '../../../models/RegisterUserRequest';
import { NotificationRequest } from '../../../models/NotificationRequest';
import { NotificationResponse } from '../../../models/NotificationResponse';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { NotificationService } from '../../../services/notification/notification';
import { PieceIdentiteResponse } from '../../../models/PieceIdentiteResponse';
import { PieceIdentiteService } from '../../../services/pieceIdentite/piece-identite';
import { LivreurService } from '../../../services/livreur/livreur';
import { LivreurResponse } from '../../../models/LivreurResponse';

@Component({
  selector: 'app-livreurs',
  standalone: false,
  templateUrl: './livreurs.html',
  styleUrl: './livreurs.css'
})
export class Livreurs {

  oLivreurs: Utilisateur[] = [];
  oUtilisateurs: Utilisateur[] = [];
  oUtilisateur: Utilisateur = {} as Utilisateur;
  oRegisterUserRequest: RegisterUserRequest = {} as RegisterUserRequest;
  oNotificationRequest : NotificationRequest = {} as NotificationRequest;
  oNotificationResponse : NotificationResponse = {} as NotificationResponse;
  selectedLivreurTrackingId!: string;
  selectedPieceIdentite?: PieceIdentiteResponse;
  oLivreurInfo : LivreurResponse = {} as LivreurResponse;
  oLivreursAffiches: Utilisateur[] = [];
  filtre: 'TOUT' | 'EN_ATTENTE' | 'VALIDE' = 'TOUT';

  constructor(
    private serviceAuth: AuthService, 
    private notificationService : NotificationService, 
    private pieceIdentiteService  : PieceIdentiteService,
    private livreurService : LivreurService,
  ) { }

  showSuccess() {
    setTimeout(() => {
      Swal.fire({
        icon: 'success',
        title: 'Valider avec succès !',
        text: 'La demande pour devenir livreur a été validé avec succès.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
      });
    }, 100);
  }

  showSuccessRejet() {
    setTimeout(() => {
      Swal.fire({
        icon: 'success',
        title: 'Rejeter avec succès !',
        text: 'La demande pour devenir livreur a été réjeté avec succès.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
      });
    }, 100);
  }

  ngOnInit(): void {
    this.recupererTousLesLivreurs();
  }

  recupererTousLesLivreurs() : void{
    this.serviceAuth.getUsers().subscribe({
      next: (livreurs) => {
          console.log("Livreurs récupérés avec succès : ",  livreurs);
          this.oUtilisateurs = livreurs;
          this.oLivreurs =  this.oUtilisateurs.filter(p => p.typeDeDemande === 'LIVREUR');
          this.appliquerFiltre(this.filtre);
      },
      error :(error) => {
        console.log("Erreur récupération des Livreurs", error);
      }
    })
  }

  validerLivreur(trackingId :string) : void{
    this.serviceAuth.getUserByTrackingId(trackingId).subscribe({
      next: (utilisateur) => {
        this.oUtilisateur = utilisateur;
        console.log(this.oUtilisateur);
        this.oRegisterUserRequest.nom = this.oUtilisateur.nom;
        this.oRegisterUserRequest.prenom = this.oUtilisateur.prenom;
        this.oRegisterUserRequest.email = this.oUtilisateur.email;
        this.oRegisterUserRequest.password = this.oUtilisateur.password;
        this.oRegisterUserRequest.telephone = this.oUtilisateur.telephone;
        this.oRegisterUserRequest.adresse = this.oUtilisateur.adresse;
        this.oRegisterUserRequest.role = "LIVREUR";
        this.oRegisterUserRequest.typeDeDemande = "LIVREUR";
        this.oRegisterUserRequest.soumisFormulaireDemande = true;
        this.serviceAuth.updateUser(this.oUtilisateur.trackingId, this.oRegisterUserRequest).subscribe({
          next: (user) => {
            console.log("Utilisateur mise à jour :", user);
                
                //Mise en place de la notification
                this.oNotificationRequest.titre = 'Validation de votre demande',
                this.oNotificationRequest.message = 'Votre demande pour devenir livreur a été validée avec succès.',
                this.oNotificationRequest.utilisateur = this.oUtilisateur.trackingId;
                this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
                  next: (notification) => {
                      this.oNotificationResponse = notification;
                      console.log(this.oNotificationResponse)
                      this.showSuccess();
                      this.recupererTousLesLivreurs();
                    },
                    error: (err) => console.error("Erreur lors de la creation de la notification :", err)
                });
              },
              error: (err) => console.error("Erreur lors de la mise a jour de l'utilisateur :", err)
            });
        },
        error: (err) => console.error("Erreur lors de la recuperation de l'utilisateur :", err)
      });
    
    }

    appliquerFiltre(filtre: 'TOUT' | 'EN_ATTENTE' | 'VALIDE') : void {
      this.filtre = filtre;
      if (filtre === 'EN_ATTENTE') {
        this.oLivreursAffiches = this.oLivreurs.filter(l => l.role === 'CLIENT' && l.soumisFormulaireDemande && l.typeDeDemande === 'LIVREUR');
        return;
      }
      if (filtre === 'VALIDE') {
        this.oLivreursAffiches = this.oLivreurs.filter(l => l.role === 'LIVREUR');
        return;
      }
      this.oLivreursAffiches = [...this.oLivreurs];
    }
  
    onFiltreChange(valeur: string): void {
      const map: Record<string, 'TOUT' | 'EN_ATTENTE' | 'VALIDE'> = {
        'TOUT': 'TOUT',
        'EN_ATTENTE': 'EN_ATTENTE',
        'VALIDE': 'VALIDE'
      };
      this.appliquerFiltre(map[valeur] ?? 'TOUT');
    }

    getTrackingIdLivreurModalRefus(trackingId: string) {
      this.selectedLivreurTrackingId = trackingId;
      }

    rejeterLivreur(trackingId :string) : void{
      this.serviceAuth.getUserByTrackingId(trackingId).subscribe({
        next: (utilisateur) => {
          this.oUtilisateur = utilisateur;
          console.log(this.oUtilisateur);
          this.oRegisterUserRequest.nom = this.oUtilisateur.nom;
          this.oRegisterUserRequest.prenom = this.oUtilisateur.prenom;
          this.oRegisterUserRequest.email = this.oUtilisateur.email;
          this.oRegisterUserRequest.password = this.oUtilisateur.password;
          this.oRegisterUserRequest.telephone = this.oUtilisateur.telephone;
          this.oRegisterUserRequest.adresse = this.oUtilisateur.adresse;
          this.oRegisterUserRequest.role = "CLIENT";
          this.oRegisterUserRequest.typeDeDemande = "AUCUN";
          this.oRegisterUserRequest.soumisFormulaireDemande = false;
          this.serviceAuth.updateUser(this.oUtilisateur.trackingId, this.oRegisterUserRequest).subscribe({
            next: (user) => {
              console.log("Utilisateur mise à jour :", user);
                  
                  //Mise en place de la notification
                  this.oNotificationRequest.titre = 'Rejet de votre demande',
                  this.oNotificationRequest.utilisateur = this.oUtilisateur.trackingId;
                  this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
                    next: (notification) => {
                        this.oNotificationResponse = notification;
                        console.log(this.oNotificationResponse)
                        this.pieceIdentiteService.getPieceIdentiteByUser(this.oUtilisateur.trackingId).subscribe({
                          next:(pieceIdentite) => {
                            this.selectedPieceIdentite = pieceIdentite;
                            console.log("Piece d'identite récupéré:", pieceIdentite);
                            this.pieceIdentiteService.deletePieceIdentite(this.selectedPieceIdentite?.trackingId).subscribe({
                              next:() => {
                                console.log("Piece d'identite suprimée:");
                                this.livreurService.getLivreurByTrackingId(this.oUtilisateur.trackingId).subscribe({
                                  next:(livreurInfo) => {
                                    this.oLivreurInfo = livreurInfo;
                                    console.log("Infos sur le livreur récupéres:", this.oLivreurInfo);
                                    this.livreurService.deleteLivreur(this.oLivreurInfo.trackingId).subscribe({
                                      next:() => {
                                        console.log("Infos sur le livreur supprimées avec succès");
                                        this.showSuccessRejet();
                                        this.recupererTousLesLivreurs();
                                        },
                                      error: (err) => console.error("Erreur lors de la recuperation des infos sur le livreur :", err)
                                    });
                                    },
                                  error: (err) => console.error("Erreur lors de la recuperation des infos sur le livreur :", err)
                                }); 
                                },
                              error: (err) => console.error("Erreur lors de la supression de la piece d'identite du porteur de projet :", err)
                            });
                            },
                          error: (err) => console.error("Erreur lors de la recuperation de la piece d'identite du porteur de projet :", err)
                        });
                      },
                      error: (err) => console.error("Erreur lors de la creation de la notification :", err)
                  });
                },
                error: (err) => console.error("Erreur lors de la mise a jour de l'utilisateur :", err)
              });
          },
          error: (err) => console.error("Erreur lors de la recuperation de l'utilisateur :", err)
        });
      }

}
