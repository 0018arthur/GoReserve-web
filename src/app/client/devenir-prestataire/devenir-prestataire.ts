import { Component } from '@angular/core';
import { PieceIdentiteRequest } from '../../models/PieceIdentiteRequest';
import { LoginResponse } from '../../models/LoginResponse';
import { Router } from '@angular/router';
import { PieceIdentiteService } from '../../services/pieceIdentite/piece-identite';
import { AuthService } from '../../services/auth/auth';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { Utilisateur } from '../../models/Utilisateur';
import { NgForm } from '@angular/forms';
import { LivreurRequest } from '../../models/LivreurRequest';
import { RegisterUserRequest } from '../../models/RegisterUserRequest';
import { LivreurService } from '../../services/livreur/livreur';

interface FilePreview {
  name: string;
  size: string;
  preview: string;
  file: File;
}



@Component({
  selector: 'app-devenir-prestataire',
  standalone: false,
  templateUrl: './devenir-prestataire.html',
  styleUrl: './devenir-prestataire.css'
})
export class DevenirPrestataire {
  oPieceIdentiteRequest : PieceIdentiteRequest = {} as PieceIdentiteRequest;
  oLoginResponse: LoginResponse = {} as LoginResponse;
  oUtilisateur: Utilisateur = {} as Utilisateur;
  oRegisterUserRequest: RegisterUserRequest = {} as RegisterUserRequest;
  oLivreurRequest: LivreurRequest = {} as LivreurRequest;
  imageUrls: string[] = [];
  files: File[] = [];
  trackingIdUser:string="";

  // Choix du type de prestataire
  selectedRole: 'GERANT' | 'LIVREUR' | null = null;
  // Champs communs


  constructor(private router: Router, private servicePieceIdentite: PieceIdentiteService, private serviceAuth: AuthService, private serviceLivreur: LivreurService) { }

  showSuccess() {
    Swal.fire({
    title: 'Veuillez patienter...',
    text: 'Traitement en cours',
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading(); 
    }
    });

    setTimeout(() => {
      Swal.fire({
        icon: 'success',
        title: 'Merci pour votre soumission !',
        text: 'Votre demande a été envoyée avec succès. Notre équipe l’examinera dans les meilleurs délais.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
        if (result.isConfirmed) {
          this.router.navigate(['/goreserve']);
        }
      });
    }, 2000);
  }

  checkboxConfirmed: boolean = false;
  isSubmitting: boolean = false;
  isSubmitted: boolean = false;

  typesPieceIdentite: string[] = [
    'Carte nationale d\'identité',
    'Passeport',
  ];

  ngOnInit(): void {
    const user = this.serviceAuth.getStoredUser();
    if (user) {
      console.log("Utilisateur récupéré depuis le localStorage :", user);
      this.trackingIdUser = user?.trackingId;
      this.oUtilisateur = user;
    } else {
      console.log("Aucun utilisateur connecté.");
    }
  }

  selectRole(role: 'GERANT' | 'LIVREUR'): void {
    this.selectedRole = role;
  }

  selectedFiles: FilePreview[] = [];
  /**
   * Gère la sélection des fichiers images
   */
  onFileSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.files = files;
    console.log("Images sélectionnées :", this.files);
    if (!files) return;

    // Limiter à 5 fichiers maximum
    if (files.length > 2) {
      alert('Vous ne pouvez sélectionner que 2 fichiers maximum.');
      return;
    }

    this.selectedFiles = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        alert(`Le fichier ${file.name} n'est pas une image valide.`);
        continue;
      }

      // Vérifier la taille (max 5MB par fichier)
      if (file.size > 5 * 1024 * 1024) {
        alert(`Le fichier ${file.name} est trop volumineux (max 5MB).`);
        continue;
      }

      // Créer l'aperçu
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedFiles.push({
          name: file.name,
          size: this.formatFileSize(file.size),
          preview: e.target.result,
          file: file
        });
      };
      reader.readAsDataURL(file);
    }
  }

    /**
   * Supprime une image de la sélection
   */
    removeImage(index: number): void {
      this.selectedFiles.splice(index, 1);
    }
  
    /**
     * Formate la taille du fichier en format lisible
     */
    private formatFileSize(bytes: number): string {
      if (bytes === 0) return '0 Byte';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }


    onSubmit(form: NgForm): void {
      if (!this.selectedRole) {
        alert('Veuillez sélectionner un type de prestataire.');
        return;
      }

      if (form.invalid) {
        // Marquer tous les champs comme touchés pour afficher les erreurs
        Object.keys(form.controls).forEach(key => {
          form.controls[key].markAsTouched();
        });
        return;
      }

      if (this.selectedRole === 'LIVREUR') {
        if (!this.oLivreurRequest.moyenTransport) {
          alert('Le moyen de transport est requis.');
          return;
        }
        if (!this.oLivreurRequest.matriculeVehicule || this.oLivreurRequest.matriculeVehicule.trim().length === 0) {
          alert('Le matricule du véhicule est requis.');
          return;
        }
      }
  
      if (this.selectedFiles.length === 0) {
        alert('Veuillez sélectionner au moins une image de votre pièce d\'identité.');
        return;
      }
  
      this.isSubmitting = false;
      this.isSubmitted = true;
      
      this.oPieceIdentiteRequest.utilisateurTrackingId = this.trackingIdUser;
      this.servicePieceIdentite.createPieceIdentite(this.oPieceIdentiteRequest).subscribe({
        next: (pieceIdentite) => {
          console.log("Piece Identite ajouté :", pieceIdentite);  
          
          if (this.files.length > 0) {
            const formData = new FormData();
            this.files.forEach(file => formData.append('files', file));
            console.log(this.files)
            console.log(pieceIdentite.trackingId)
            this.servicePieceIdentite.uploadImagePieceIdentite(pieceIdentite.trackingId, formData).subscribe({
              next: (imageUrls) => {
                console.log("Images enregistrées : ", imageUrls);
                if(this.selectedRole === 'GERANT'){
                    this.oRegisterUserRequest.nom = this.oUtilisateur.nom;
                    this.oRegisterUserRequest.prenom = this.oUtilisateur.prenom;
                    this.oRegisterUserRequest.email = this.oUtilisateur.email;
                    this.oRegisterUserRequest.password = this.oUtilisateur.password;
                    this.oRegisterUserRequest.telephone = this.oUtilisateur.telephone;
                    this.oRegisterUserRequest.role = "CLIENT";
                    this.oRegisterUserRequest.typeDeDemande = "GERANT";
                    this.oRegisterUserRequest.soumisFormulaireDemande = true;
                    this.serviceAuth.updateUser(this.trackingIdUser, this.oRegisterUserRequest).subscribe({
                      next: (user) => {
                        console.log("Utilisateur mise à jour :", user);
                        if (!this.isSubmitting && this.isSubmitted) {
                          this.showSuccess();
                        }
                        this.serviceAuth.getCurrentUser(this.oLoginResponse.token).subscribe({
                          next: (user) => {
                            console.log("Utilisateur connecté :", user);
                            localStorage.setItem('currentUser', JSON.stringify(user));
                            localStorage.setItem('userRole', user.role);
                            this.serviceAuth.setUser(user);
                            console.log("Utilisateur enregistré dans le localStorage !");
                          },
                          error: (error) => {
                            console.log("Erreur récupération utilisateur", error);
                          }
                        });
                      },
                      error: (error) => {
                        console.log("Erreur lors de la récupération de l'utilisateur", error);
                      }
                    });
                }
                if(this.selectedRole === 'LIVREUR'){
                  this.oRegisterUserRequest.nom = this.oUtilisateur.nom;
                  this.oRegisterUserRequest.prenom = this.oUtilisateur.prenom;
                  this.oRegisterUserRequest.email = this.oUtilisateur.email;
                  this.oRegisterUserRequest.password = this.oUtilisateur.password;
                  this.oRegisterUserRequest.telephone = this.oUtilisateur.telephone;
                  this.oRegisterUserRequest.role = "CLIENT";
                  this.oRegisterUserRequest.typeDeDemande = "LIVREUR";
                  this.oRegisterUserRequest.soumisFormulaireDemande = true;
                  this.serviceAuth.updateUser(this.trackingIdUser, this.oRegisterUserRequest).subscribe({
                    next: (user) => {
                      console.log("Utilisateur mise à jour :", user);
                      this.oLivreurRequest.utilisateurTrackingId = this.trackingIdUser;
                      this.oLivreurRequest.disponibilite = false;
                      this.serviceLivreur.createLivreur(this.oLivreurRequest).subscribe({
                        next: (livreur) => {
                          console.log("Livreur crée avec succès  :", livreur);
                          if (!this.isSubmitting && this.isSubmitted) {
                            this.showSuccess();
                          }
                          this.serviceAuth.getCurrentUser(this.oLoginResponse.token).subscribe({
                            next: (user) => {
                              console.log("Utilisateur connecté :", user);
                              localStorage.setItem('currentUser', JSON.stringify(user));
                              localStorage.setItem('userRole', user.role);
                              this.serviceAuth.setUser(user);
                              console.log("Utilisateur enregistré dans le localStorage !");
                            },
                            error: (error) => {
                              console.log("Erreur récupération utilisateur", error);
                            }
                          });
                        },
                        error: (error) => {
                          console.log("Erreur lors de la création du livreur", error);
                        }
                      });
                    },
                    error: (error) => {
                      console.log("Erreur lors de la récupération de l'utilisateur", error);
                    }
                  });
                }
              },
              error: (err) => console.error("Erreur lors de l'upload des images :", err)
            });
          } else {
            alert("Piece Identite ajouté sans images.");
          }
        },
        error: (err) => console.error("Erreur lors de l'ajout du Piece Identite :", err)
      });
    }
  
}
