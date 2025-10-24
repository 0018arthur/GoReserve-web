import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { EtablissementRequest } from '../../../models/EtablissementRequest';
import { EtablissementService } from '../../../services/etablissement/etablissement';
import { AuthService } from '../../../services/auth/auth';
import Swal, { SweetAlertResult } from 'sweetalert2';

interface FilePreview {
  name: string;
  size: string;
  preview: string;
  file: File;
}

@Component({
  selector: 'app-ajouter-etablissement',
  standalone: false,
  templateUrl: './ajouter-etablissement.html',
  styleUrl: './ajouter-etablissement.css'
})
export class AjouterEtablissement {
  oEtablissementRequest: EtablissementRequest = {
    reservationTable: false
  } as EtablissementRequest;
  numeroLicence: string = '';
  licenceFile: File | null = null;
  selectedImages: FilePreview[] = [];
  imageFiles: File[] = [];
  isSubmitting: boolean = false;
  gerantTrackingId: string = '';

  // Catégories disponibles
  categories: string[] = [
    '1 étoile',
    '2 étoiles', 
    '3 étoiles',
    '4 étoiles',
    '5 étoiles',
    'Gastronomique',
    'Bistronomique',
    'Brasserie',
    'Fast-food',
    'Café',
    'Bar',
    'Autre'
  ];

  constructor(
    private router: Router,
    private etablissementService: EtablissementService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getStoredUser();
    if (user) {
      this.gerantTrackingId = user.trackingId;
      this.oEtablissementRequest.gerantTrackingId = this.gerantTrackingId;
    } else {
      console.log("Aucun utilisateur connecté.");
      this.router.navigate(['/login']);
    }
  }

  /**
   * Gère la sélection du fichier de licence
   */
  onLicenceFileSelect(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (file.type !== 'application/pdf') {
      alert('Veuillez sélectionner un fichier PDF valide.');
      return;
    }

    // Vérifier la taille (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Le fichier PDF est trop volumineux (max 10MB).');
      return;
    }

    this.licenceFile = file;
  }

  /**
   * Gère la sélection des fichiers images
   */
  onImagesSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    if (!files) return;

    // Limiter à 10 fichiers maximum
    if (files.length > 10) {
      alert('Vous ne pouvez sélectionner que 10 images maximum.');
      return;
    }

    this.selectedImages = [];
    this.imageFiles = [];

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
        this.selectedImages.push({
          name: file.name,
          size: this.formatFileSize(file.size),
          preview: e.target.result,
          file: file
        });
        this.imageFiles.push(file);
      };
      reader.readAsDataURL(file);
    }
  }

  /**
   * Supprime une image de la sélection
   */
  removeImage(index: number): void {
    this.selectedImages.splice(index, 1);
    this.imageFiles.splice(index, 1);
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

  /**
   * Soumet le formulaire
   */
  onSubmit(form: NgForm): void {
    if (form.invalid) {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      return;
    }

    if (!this.licenceFile) {
      alert('Veuillez sélectionner le document de licence.');
      return;
    }

    if (this.selectedImages.length < 3) {
      alert('Veuillez sélectionner au moins 3 images de votre établissement.');
      return;
    }

    this.isSubmitting = true;

    // Créer l'établissement
    this.oEtablissementRequest.gerantTrackingId = this.gerantTrackingId;
    this.etablissementService.createEtablissement(this.oEtablissementRequest).subscribe({
      next: (etablissement) => {
        console.log("Établissement créé :", etablissement);
        
        // Upload des fichiers (licence et images)
        this.uploadFiles(etablissement.trackingId);
      },
      error: (error) => {
        console.error("Erreur lors de la création de l'établissement :", error);
        this.isSubmitting = false;
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la création de l\'établissement.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  /**
   * Upload des fichiers (licence et images)
   */
  private uploadFiles(etablissementTrackingId: string): void {
    let uploadsCompleted = 0;
    const totalUploads = (this.licenceFile ? 1 : 0) + (this.imageFiles.length > 0 ? 1 : 0);
    
    if (totalUploads === 0) {
      this.showSuccess();
      return;
    }

    // Upload du document de licence
    if (this.licenceFile) {
      const licenceFormData = new FormData();
      licenceFormData.append('files', this.licenceFile);
      
      this.etablissementService.uploadDocumentLicenceExploitation(etablissementTrackingId, licenceFormData).subscribe({
        next: (licenceUrls) => {
          console.log("Document de licence uploadé :", licenceUrls);
          uploadsCompleted++;
          if (uploadsCompleted === totalUploads) {
            this.showSuccess();
          }
        },
        error: (error) => {
          console.error("Erreur lors de l'upload du document de licence :", error);
          this.isSubmitting = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'upload du document de licence.',
            confirmButtonText: 'OK'
          });
        }
      });
    }

    // Upload des images de l'établissement
    if (this.imageFiles.length > 0) {
      const imagesFormData = new FormData();
      this.imageFiles.forEach(file => imagesFormData.append('files', file));
      
      this.etablissementService.uploadImageEtablissement(etablissementTrackingId, imagesFormData).subscribe({
        next: (imageUrls) => {
          console.log("Images de l'établissement uploadées :", imageUrls);
          uploadsCompleted++;
          if (uploadsCompleted === totalUploads) {
            this.showSuccess();
          }
        },
        error: (error) => {
          console.error("Erreur lors de l'upload des images :", error);
          this.isSubmitting = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'upload des images.',
            confirmButtonText: 'OK'
          });
        }
      });
    }
  }

  /**
   * Annule l'ajout et retourne à la liste
   */
  onCancel(): void {
    this.router.navigate(['/gerant/mes-etablissements']);
  }

  /**
   * Affiche le message de succès
   */
  showSuccess(): void {
    this.isSubmitting = false;
    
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
        title: 'Établissement ajouté !',
        text: 'Votre établissement a été ajouté avec succès et sera visible sur la plateforme après validation.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
        if (result.isConfirmed) {
          this.router.navigate(['/gerant/mes-etablissements']);
        }
      });
    }, 2000);
  }
}
