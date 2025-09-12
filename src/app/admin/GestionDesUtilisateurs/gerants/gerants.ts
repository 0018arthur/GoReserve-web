import { Component } from '@angular/core';
import { Utilisateur } from '../../../models/Utilisateur';
import { AuthService } from '../../../services/auth/auth';
import { RegisterUserRequest } from '../../../models/RegisterUserRequest';
import { NotificationResponse } from '../../../models/NotificationResponse';
import { NotificationRequest } from '../../../models/NotificationRequest';
import { NotificationService } from '../../../services/notification/notification';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { PieceIdentiteService } from '../../../services/pieceIdentite/piece-identite';
import { PieceIdentiteResponse } from '../../../models/PieceIdentiteResponse';

@Component({
  selector: 'app-gerants',
  standalone: false,
  templateUrl: './gerants.html',
  styleUrl: './gerants.css'
})
export class Gerants {

  oGerants: Utilisateur[] = [];
  oGerantsAffiches: Utilisateur[] = [];
  filtre: 'TOUT' | 'EN_ATTENTE' | 'VALIDE' = 'TOUT';
  oUtilisateur: Utilisateur = {} as Utilisateur;
  oUtilisateurs: Utilisateur[] = [];
  oRegisterUserRequest: RegisterUserRequest = {} as RegisterUserRequest;
  oNotificationRequest : NotificationRequest = {} as NotificationRequest;
  oNotificationResponse : NotificationResponse = {} as NotificationResponse;
  selectedGerantTrackingId!: string;
  selectedPieceIdentite?: PieceIdentiteResponse;

  constructor(private serviceAuth: AuthService, private notificationService : NotificationService, private pieceIdentiteService  : PieceIdentiteService) { }

  showSuccess() {
    setTimeout(() => {
      Swal.fire({
        icon: 'success',
        title: 'Valider avec succès !',
        text: 'La demande pour devenir gerant a été validé avec succès.',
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
        text: 'La demande pour devenir gerant a été réjeté avec succès.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
      });
    }, 100);
  }
  
  ngOnInit(): void {
    this.recupererTousLesGerants();
  }

  recupererTousLesGerants() : void{
    this.serviceAuth.getUsers().subscribe({
      next: (gerants) => {
          console.log("Gerants récupérés avec succès : ",  gerants);
          this.oUtilisateurs = gerants;
          this.oGerants =  this.oUtilisateurs.filter(p => p.typeDeDemande === 'GERANT');
          this.appliquerFiltre(this.filtre);
      },
      error :(error) => {
        console.log("Erreur récupération des Gerants", error);
      }
    })
  }

  appliquerFiltre(filtre: 'TOUT' | 'EN_ATTENTE' | 'VALIDE') : void {
    this.filtre = filtre;
    if (filtre === 'EN_ATTENTE') {
      this.oGerantsAffiches = this.oGerants.filter(g => g.role === 'CLIENT' && g.soumisFormulaireDemande && g.typeDeDemande === 'GERANT');
      return;
    }
    if (filtre === 'VALIDE') {
      this.oGerantsAffiches = this.oGerants.filter(g => g.role === 'GERANT');
      return;
    }
    this.oGerantsAffiches = [...this.oGerants];
  }

  onFiltreChange(valeur: string): void {
    const map: Record<string, 'TOUT' | 'EN_ATTENTE' | 'VALIDE'> = {
      'TOUT': 'TOUT',
      'EN_ATTENTE': 'EN_ATTENTE',
      'VALIDE': 'VALIDE'
    };
    this.appliquerFiltre(map[valeur] ?? 'TOUT');
  }

  validerGerant(trackingId :string) : void{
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
        this.oRegisterUserRequest.role = "GERANT";
        this.oRegisterUserRequest.typeDeDemande = "GERANT";
        this.oRegisterUserRequest.soumisFormulaireDemande = true;
        this.serviceAuth.updateUser(this.oUtilisateur.trackingId, this.oRegisterUserRequest).subscribe({
          next: (user) => {
            console.log("Utilisateur mise à jour :", user);
                
                //Mise en place de la notification
                this.oNotificationRequest.titre = 'Validation de votre demande',
                this.oNotificationRequest.message = 'Votre demande pour devenir gérant a été validée avec succès.',
                this.oNotificationRequest.utilisateur = this.oUtilisateur.trackingId;
                this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
                  next: (notification) => {
                      this.oNotificationResponse = notification;
                      console.log(this.oNotificationResponse)
                      this.showSuccess();
                      this.recupererTousLesGerants();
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

    getTrackingIdGerantModalRefus(trackingId: string) {
      this.selectedGerantTrackingId = trackingId;
      }

    
      rejeterGerant(trackingId :string) : void{
        this.serviceAuth.getUserByTrackingId(trackingId).subscribe({
          next: (utilisateur) => {
            this.oUtilisateur = utilisateur;
            console.log(this.oUtilisateur);
            this.oRegisterUserRequest.nom = this.oUtilisateur.nom;
            this.oRegisterUserRequest.prenom = this.oUtilisateur.prenom;
            this.oRegisterUserRequest.email = this.oUtilisateur.email;
            this.oRegisterUserRequest.password = this.oUtilisateur.password;
            this.oRegisterUserRequest.telephone = this.oUtilisateur.telephone;
            this.oRegisterUserRequest.adresse = '';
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
                                  this.showSuccessRejet();
                                  this.recupererTousLesGerants();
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
