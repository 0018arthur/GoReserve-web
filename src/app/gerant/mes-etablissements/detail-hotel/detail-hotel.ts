import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EtablissementResponse } from '../../../models/EtablissementResponse';
import { EtablissementService } from '../../../services/etablissement/etablissement';
import { HotelServiceService } from '../../../services/hotel-service/hotel-service.service';
import { HotelServiceRequest } from '../../../models/HotelServiceRequest';
import { HotelServiceResponse } from '../../../models/HotelServiceResponse';
import { PolitiqueHotelService } from '../../../services/politique-hotel/politique-hotel.service';
import { PolitiqueHotelRequest } from '../../../models/PolitiqueHotelRequest';
import { PolitiqueHotelResponse } from '../../../models/PolitiqueHotelResponse';
import { EquipementHotelService } from '../../../services/equipement-hotel/equipement-hotel.service';
import { EquipementHotelRequest } from '../../../models/EquipementHotelRequest';
import { EquipementHotelResponse } from '../../../models/EquipementHotelResponse';
import { ChambreService } from '../../../services/chambre/chambre';
import { ChambreRequest } from '../../../models/ChambreRequest';
import { environment } from '../../../../environments/environment.development';
import Swal, { SweetAlertResult } from 'sweetalert2';



interface FilePreview {
  name: string;
  size: string;
  preview: string;
  file: File;
}

@Component({
  selector: 'app-detail-hotel',
  standalone: false,
  templateUrl: './detail-hotel.html',
  styleUrl: './detail-hotel.css'
})
export class DetailHotel implements OnInit {
  hotel: EtablissementResponse | null = null;
  hotelImages: string[] = [];
  hotelServices: HotelServiceResponse[] = [];
  hotelEquipments: EquipementHotelResponse[] = [];
  hotelPolitiques: PolitiqueHotelResponse[] = [];
  hotelChambres: any[] = [];
  isLoading: boolean = true;
  error: string = '';
  protected apiUrl = environment.apiUrl;
  protected baseUrl = environment.baseUrl;


  // Gestion des carousels de chambres
  chambreCurrentImages: { [key: string]: number } = {};
  modalCurrentImageIndex: number = 0;

  // Formulaire pour l'ajout de service
  serviceForm: FormGroup;
  isAddingService: boolean = false;

  // Formulaire pour l'ajout d'équipement
  equipmentForm: FormGroup;
  isAddingEquipment: boolean = false;

  // Formulaire pour l'ajout de politique
  politiqueForm: FormGroup;
  isAddingPolitique: boolean = false;

  // Formulaire pour l'ajout de chambre
  chambreForm: FormGroup;
  isAddingChambre: boolean = false;
  selectedChambreImages: FilePreview[] = [];
  chambreImageFiles: File[] = [];
  chambreEquipments: any[] = [];
  chambreServices: any[] = [];
  isSubmittingChambre: boolean = false;

  // Modal détails chambre
  selectedChambre: any | null = null;
  isChambreModalOpen: boolean = false;

  // Modal détails politique
  selectedPolitique: PolitiqueHotelResponse | null = null;
  isPolitiqueModalOpen: boolean = false;

  // Modal détails équipement
  selectedEquipement: EquipementHotelResponse | null = null;
  isEquipementModalOpen: boolean = false;

  // Modal détails service
  selectedService: HotelServiceResponse | null = null;
  isServiceModalOpen: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private etablissementService: EtablissementService,
    private hotelServiceService: HotelServiceService,
    private equipementHotelService: EquipementHotelService,
    private politiqueHotelService: PolitiqueHotelService,
    private chambreService: ChambreService,
    private fb: FormBuilder
  ) {
    this.serviceForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      categorie: ['', Validators.required],
      description: [''],
      typePrix: ['GRATUIT', Validators.required],
      prix: [0, [Validators.min(0)]],
      duree: [''],
      disponibilite: ['H24', Validators.required],
      statut: ['ACTIF', Validators.required],
      reservationRequise: [false]
    });

    // Initialiser l'état du prix selon typePrix
    this.onTypePrixChange();

    this.equipmentForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      categorie: ['', Validators.required],
      description: [''],
      quantite: [1, [Validators.required, Validators.min(1)]],
      localisation: [''],
      statut: ['ACTIF', Validators.required]
    });

    this.politiqueForm = this.fb.group({
      titre: ['', [Validators.required, Validators.minLength(2)]],
      categorie: ['', Validators.required],
      description: ['', Validators.required],
      contenu: ['', Validators.required],
      priorite: ['MOYENNE', Validators.required],
      applicableA: ['tous_clients', Validators.required],
      dateEffet: [''],
      dateExpiration: [''],
      statut: ['ACTIF', Validators.required]
    });

    this.chambreForm = this.fb.group({
      numero: ['', [Validators.required, Validators.min(1)]],
      type: ['', Validators.required],
      prixParNuit: ['', [Validators.required, Validators.min(0)]],
      prixReservation: ['', [Validators.required, Validators.min(0)]],
      capacite: [2, [Validators.min(1), Validators.max(10)]],
      description: ['', Validators.required],
      surface: ['', Validators.required],
      etage: ['', Validators.required],
      vue: ['', Validators.required],
      etat: ['disponible', Validators.required],
      wifi: [false]
    });
  }

  ngOnInit(): void {
    this.loadHotelDetails();
    this.initializeChambreData();
  }

  loadHotelDetails(): void {
    const trackingId = this.route.snapshot.paramMap.get('trackingId');
    
    if (!trackingId) {
      this.error = 'ID de l\'hôtel non trouvé';
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.etablissementService.getEtablissementById(trackingId).subscribe({
      next: (hotel: EtablissementResponse) => {
        this.hotel = hotel;
        this.loadHotelImages(hotel.trackingId);
        this.loadHotelServices(hotel.trackingId);
        this.loadHotelEquipments(hotel.trackingId);
        this.loadHotelPolitiques(hotel.trackingId);
        this.loadHotelChambres(hotel.trackingId);
        this.isLoading = false;
        console.log('Détails de l\'hôtel chargés :', hotel);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des détails de l\'hôtel :', error);
        this.error = 'Erreur lors du chargement des détails de l\'hôtel';
        this.isLoading = false;
      }
    });
  }

  loadHotelImages(trackingId: string): void {
    // Récupération des images depuis l'API
    if (this.hotel && this.hotel.imagesEtablissement && this.hotel.imagesEtablissement.length > 0) {
      this.hotelImages = this.hotel.imagesEtablissement.map(imageUrl => this.baseUrl + imageUrl);
    } else {
      // Images de démonstration si aucune image n'est disponible
      this.hotelImages = [
        'assets/images/category/hotel/4by3/01.jpg',
        'assets/images/category/hotel/4by3/02.jpg',
        'assets/images/category/hotel/4by3/03.jpg',
        'assets/images/category/hotel/4by3/04.jpg',
        'assets/images/category/hotel/4by3/05.jpg',
        'assets/images/category/hotel/4by3/06.jpg'
      ];
    }
  }

  goBack(): void {
    this.router.navigate(['/gerant/mes-etablissements']);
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

  onImageError(event: any): void {
    // Gestion des erreurs de chargement d'images
    event.target.src = 'assets/images/placeholder-image.jpg'; // Image de remplacement
    console.warn('Erreur de chargement d\'image:', event.target.src);
  }

  openPdfInNewTab(pdfUrl: string): void {
    // Ouvrir le PDF dans un nouvel onglet
    window.open(this.baseUrl + pdfUrl, '_blank');
  }

  onPdfLoad(event: any): void {
    console.log('PDF chargé avec succès:', event.target.src);
  }

  onPdfError(event: any): void {
    console.warn('Erreur de chargement du PDF:', event.target.src);
    // Optionnel: afficher un message d'erreur ou une alternative
  }

  getFileName(url: string): string {
    // Extraire le nom du fichier de l'URL
    const fileName = url.split('/').pop() || 'Document PDF';
    return fileName.length > 20 ? fileName.substring(0, 20) + '...' : fileName;
  }

  hasLicenceDocuments(): boolean {
    return !!(this.hotel?.imagesLicenceExploitation && this.hotel.imagesLicenceExploitation.length > 0);
  }

  // Méthodes pour la gestion des services
  loadHotelServices(hotelId: string): void {
    this.hotelServiceService.getHotelServicesByEtablissement(hotelId).subscribe({
      next: (services) => {
        this.hotelServices = services || [];
        console.log('Services de l\'hôtel chargés :', this.hotelServices);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des services :', error);
        // Fallback démo
        this.hotelServices = this.getDemoServices() as unknown as HotelServiceResponse[];
      }
    });
  }

  // Données de démonstration pour les services
  getDemoServices(): any[] {
    return [
      {
        id: 1,
        name: 'Spa & Wellness',
        category: 'wellness',
        description: 'Centre de bien-être avec massages, sauna et jacuzzi',
        price: 25000,
        duration: '2h',
        availability: 'business',
        status: 'active',
        requiresReservation: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 2,
        name: 'Restaurant Gastronomique',
        category: 'restaurant',
        description: 'Cuisine française raffinée avec terrasse panoramique',
        price: 15000,
        duration: '1h30',
        availability: 'business',
        status: 'active',
        requiresReservation: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 3,
        name: 'Navette Aéroport',
        category: 'transport',
        description: 'Service de navette gratuite vers l\'aéroport',
        price: 0,
        duration: '30min',
        availability: '24h',
        status: 'active',
        requiresReservation: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 4,
        name: 'Centre d\'Affaires',
        category: 'business',
        description: 'Salles de réunion équipées et accès internet haut débit',
        price: 5000,
        duration: 'Toute la journée',
        availability: 'business',
        status: 'active',
        requiresReservation: false,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 5,
        name: 'Piscine & Fitness',
        category: 'recreation',
        description: 'Piscine extérieure et salle de sport moderne',
        price: 0,
        duration: 'Toute la journée',
        availability: '24h',
        status: 'active',
        requiresReservation: false,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 6,
        name: 'Service Conciergerie',
        category: 'concierge',
        description: 'Assistance personnalisée pour vos besoins',
        price: 0,
        duration: '24h/24',
        availability: '24h',
        status: 'active',
        requiresReservation: false,
        hotelId: this.hotel?.trackingId || '0'
      }
    ];
  }

  // Ajouter un nouveau service
  addService(): void {
    if (this.serviceForm.invalid || !this.hotel) return;

    const request: HotelServiceRequest = {
      nom: this.serviceForm.value.nom,
      categorie: this.serviceForm.value.categorie,
      description: this.serviceForm.value.description,
      typePrix: this.serviceForm.value.typePrix,
      prix: this.serviceForm.value.prix,
      duree: this.serviceForm.value.duree,
      disponibilite: this.serviceForm.value.disponibilite,
      statut: this.serviceForm.value.statut,
      reservationRequise: this.serviceForm.value.reservationRequise,
      etablissementTrackingId: this.hotel.trackingId
    };

    this.hotelServiceService.createHotelService(request).subscribe({
      next: (created) => {
        if (created) this.hotelServices.unshift(created);
        this.serviceForm.reset();
        this.isAddingService = false;
        console.log('Service hôtel créé :', created);
        
        Swal.fire({
          title: 'Succès !',
          text: 'Le service a été ajouté avec succès.',
          icon: 'success',
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la création du service hôtel :', error);
        Swal.fire({
          title: 'Erreur',
          text: 'Une erreur est survenue lors de l\'ajout du service.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Supprimer un service
  deleteService(serviceId: any): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) return;

    // Supporte id (démo) ou trackingId (réel)
    let trackingId: string | undefined = typeof serviceId === 'string' ? serviceId : undefined;
    if (!trackingId) {
      const found = this.hotelServices.find((s: any) => (s as any).id === serviceId);
      trackingId = found?.trackingId;
    }
    if (!trackingId) {
      console.warn('Impossible de déterminer le trackingId du service');
      return;
    }

    this.hotelServiceService.deleteHotelService(trackingId).subscribe({
      next: () => {
        this.hotelServices = this.hotelServices.filter(s => s.trackingId !== trackingId);
        console.log('Service supprimé avec succès');
        Swal.fire({
          icon: 'success',
          title: 'Supprimé !',
          text: 'Le service a été supprimé avec succès.',
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du service :', error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la suppression du service.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Modifier le statut d'un service
  toggleServiceStatus(service: HotelServiceResponse): void {
    const newStatut = service.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    const request: HotelServiceRequest = {
      nom: service.nom,
      categorie: service.categorie,
      description: service.description,
      typePrix: service.typePrix,
      prix: service.prix,
      duree: service.duree,
      disponibilite: service.disponibilite,
      statut: newStatut,
      reservationRequise: service.reservationRequise,
      etablissementTrackingId: service.etablissementTrackingId
    };

    this.hotelServiceService.updateHotelService(service.trackingId, request).subscribe({
      next: (updated) => {
        const index = this.hotelServices.findIndex(s => s.trackingId === service.trackingId);
        if (index !== -1) this.hotelServices[index] = updated;
        console.log('Statut du service mis à jour :', updated);
        Swal.fire({
          icon: 'success',
          title: 'Statut mis à jour',
          text: `Le service ${updated.nom} est maintenant ${updated.statut}.`,
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la mise à jour du statut.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Annuler l'ajout de service
  cancelAddService(): void {
    this.serviceForm.reset();
    this.isAddingService = false;
  }

  // Active/désactive le champ prix selon le typePrix sélectionné
  onTypePrixChange(): void {
    const typePrix = this.serviceForm.get('typePrix')?.value;
    const prixControl = this.serviceForm.get('prix');
    if (!prixControl) return;

    if (typePrix === 'GRATUIT') {
      prixControl.disable({ emitEvent: false });
      prixControl.setValue(0, { emitEvent: false });
    } else {
      prixControl.enable({ emitEvent: false });
    }
  }

  // Obtenir l'icône selon la catégorie
  getServiceIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'bien-etre-spa': 'fas fa-spa',
      'restaurant-bar': 'fas fa-utensils',
      'transport': 'fas fa-car',
      'services-affaires': 'fas fa-briefcase',
      'loisirs-divertissement': 'fas fa-gamepad',
      'conciergerie': 'fas fa-concierge-bell',
      'autre': 'fas fa-cog'
    };
    return icons[category] || 'fas fa-cog';
  }

  // Obtenir le nom de la catégorie en français
  getCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'bien-etre-spa': 'Bien-être & Spa',
      'restaurant-bar': 'Restaurant & Bar',
      'transport': 'Transport',
      'services-affaires': 'Services d\'affaires',
      'loisirs-divertissement': 'Loisirs & Divertissement',
      'conciergerie': 'Conciergerie',
      'autre': 'Autre'
    };
    return categories[category] || category;
  }

  // Méthodes pour la gestion des équipements
  loadHotelEquipments(hotelId: string): void {
    this.equipementHotelService.getEquipementHotelsByEtablissement(hotelId).subscribe({
      next: (equipements) => {
        this.hotelEquipments = equipements;
        console.log('Équipements chargés depuis l\'API :', equipements);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des équipements :', error);
      }
    });
  }

  // Données de démonstration pour les équipements
  getDemoEquipments(): any[] {
    return [
      {
        id: 1,
        name: 'Télévision LED 55 pouces',
        category: 'room',
        description: 'Télévision Samsung 4K Ultra HD avec Smart TV',
        quantity: 50,
        condition: 'excellent',
        location: 'Chambres standards',
        brand: 'Samsung',
        model: 'UN55TU8000FXZA',
        purchaseDate: '2023-01-15',
        warrantyExpiry: '2026-01-15',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 2,
        name: 'Climatiseur central',
        category: 'common',
        description: 'Système de climatisation central pour tout l\'hôtel',
        quantity: 1,
        condition: 'good',
        location: 'Salle technique',
        brand: 'Carrier',
        model: '42QHC018DS',
        purchaseDate: '2022-06-10',
        warrantyExpiry: '2025-06-10',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 3,
        name: 'Piscine extérieure',
        category: 'recreation',
        description: 'Piscine de 25m x 12m avec système de filtration',
        quantity: 1,
        condition: 'excellent',
        location: 'Jardin principal',
        brand: 'Pentair',
        model: 'IntelliFlo VSF',
        purchaseDate: '2022-03-20',
        warrantyExpiry: '2027-03-20',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 4,
        name: 'Système de sécurité',
        category: 'safety',
        description: 'Caméras de surveillance et système d\'alarme',
        quantity: 1,
        condition: 'good',
        location: 'Réception',
        brand: 'Hikvision',
        model: 'DS-7608NI-K2',
        purchaseDate: '2022-08-05',
        warrantyExpiry: '2025-08-05',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 5,
        name: 'Équipement de cuisine professionnel',
        category: 'kitchen',
        description: 'Four professionnel, réfrigérateur et lave-vaisselle',
        quantity: 1,
        condition: 'fair',
        location: 'Cuisine principale',
        brand: 'Rational',
        model: 'SelfCookingCenter',
        purchaseDate: '2021-11-12',
        warrantyExpiry: '2024-11-12',
        status: 'maintenance',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 6,
        name: 'Jacuzzi',
        category: 'recreation',
        description: 'Jacuzzi extérieur pour 6 personnes',
        quantity: 1,
        condition: 'excellent',
        location: 'Spa & Wellness',
        brand: 'Jacuzzi',
        model: 'J-470',
        purchaseDate: '2023-02-28',
        warrantyExpiry: '2026-02-28',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 7,
        name: 'Système Wi-Fi',
        category: 'common',
        description: 'Réseau Wi-Fi haute vitesse pour tout l\'hôtel',
        quantity: 1,
        condition: 'good',
        location: 'Salle serveurs',
        brand: 'Cisco',
        model: 'Catalyst 9300',
        purchaseDate: '2022-09-15',
        warrantyExpiry: '2025-09-15',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 8,
        name: 'Ascenseur',
        category: 'common',
        description: 'Ascenseur de 8 personnes avec système moderne',
        quantity: 2,
        condition: 'good',
        location: 'Hall principal',
        brand: 'Otis',
        model: 'Gen2',
        purchaseDate: '2021-05-20',
        warrantyExpiry: '2024-05-20',
        status: 'active',
        hotelId: this.hotel?.trackingId || '0'
      }
    ];
  }

  // Ajouter un nouvel équipement
  addEquipment(): void {
    if (this.equipmentForm.valid && this.hotel) {
      const token = localStorage.getItem('userToken');
      const userRole = localStorage.getItem('userRole');
      
      if (!token || userRole !== 'GERANT') {
        Swal.fire({
          title: 'Erreur d\'authentification',
          text: 'Vous devez être connecté en tant que gérant pour ajouter un équipement.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
        return;
      }

      const equipmentRequest: EquipementHotelRequest = {
        nom: this.equipmentForm.value.nom,
        categorie: this.equipmentForm.value.categorie,
        description: this.equipmentForm.value.description || '',
        quantite: this.equipmentForm.value.quantite,
        statut: this.equipmentForm.value.statut,
        localisation: this.equipmentForm.value.localisation || '',
        etablissementTrackingId: this.hotel.trackingId
      };

      this.equipementHotelService.createEquipementHotel(equipmentRequest).subscribe({
        next: (equipment) => {
          console.log('Équipement créé avec succès :', equipment);
          this.hotelEquipments.push(equipment);
          this.equipmentForm.reset();
          this.isAddingEquipment = false;
          
          Swal.fire({
            title: 'Succès !',
            text: 'L\'équipement a été ajouté avec succès.',
            icon: 'success',
            confirmButtonText: 'OK'
          });
        },
        error: (error) => {
          console.error('Erreur lors de la création de l\'équipement :', error);
          Swal.fire({
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'ajout de l\'équipement.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
      });
    }
  }

  // Supprimer un équipement
  deleteEquipment(equipmentId: string): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action supprimera définitivement l\'équipement.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.equipementHotelService.deleteEquipementHotel(equipmentId).subscribe({
          next: () => {
            this.hotelEquipments = this.hotelEquipments.filter(e => e.trackingId !== equipmentId);
            Swal.fire({
              title: 'Supprimé !',
              text: 'L\'équipement a été supprimé avec succès.',
              icon: 'success',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de la suppression de l\'équipement :', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la suppression de l\'équipement.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  // Modifier le statut d'un équipement
  toggleEquipmentStatus(equipment: EquipementHotelResponse): void {
    const newStatus = equipment.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    
    const equipmentRequest: EquipementHotelRequest = {
      nom: equipment.nom,
      categorie: equipment.categorie,
      description: equipment.description || '',
      quantite: equipment.quantite,
      statut: newStatus,
      localisation: equipment.localisation || '',
      etablissementTrackingId: equipment.etablissementTrackingId
    };

    this.equipementHotelService.updateEquipementHotel(equipment.trackingId, equipmentRequest).subscribe({
      next: (updatedEquipment) => {
        const index = this.hotelEquipments.findIndex(e => e.trackingId === equipment.trackingId);
        if (index !== -1) {
          this.hotelEquipments[index] = updatedEquipment;
        }
        Swal.fire({
          title: 'Succès !',
          text: `L'équipement est maintenant ${newStatus === 'ACTIF' ? 'actif' : 'inactif'}.`,
          icon: 'success',
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
        Swal.fire({
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la mise à jour du statut.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Annuler l'ajout d'équipement
  cancelAddEquipment(): void {
    this.equipmentForm.reset();
    this.isAddingEquipment = false;
  }

  // Obtenir l'icône selon la catégorie d'équipement
  getEquipmentIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'chambre': 'fas fa-bed',
      'commun': 'fas fa-building',
      'loisirs': 'fas fa-swimming-pool',
      'affaires': 'fas fa-briefcase',
      'securite': 'fas fa-shield-alt',
      'cuisine': 'fas fa-utensils',
      'salle-bain': 'fas fa-bath',
      'autre': 'fas fa-cog'
    };
    return icons[category] || 'fas fa-cog';
  }

  // Obtenir le nom de la catégorie d'équipement en français
  getEquipmentCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'chambre': 'Équipements de chambre',
      'commun': 'Espaces communs',
      'loisirs': 'Loisirs & Divertissement',
      'affaires': 'Services d\'affaires',
      'securite': 'Sécurité & Sécurité',
      'cuisine': 'Cuisine & Restauration',
      'salle-bain': 'Salle de bain',
      'autre': 'Autre'
    };
    return categories[category] || category;
  }



  // Ajouter une nouvelle politique
  addPolicy(): void {
    if (this.politiqueForm.valid && this.hotel) {
      const policyData = {
        ...this.politiqueForm.value,
        hotelId: this.hotel.trackingId
      };

      // Pour la démonstration, ajouter la politique localement
      const newPolicy = {
        id: Date.now(),
        ...policyData
      };
      this.hotelPolitiques.push(newPolicy);
      this.politiqueForm.reset();
      this.isAddingPolitique = false;
      console.log('Politique ajoutée avec succès :', newPolicy);

      // En production, décommenter ce code :
      /*
      this.hotelPolicyService.createPolicy(policyData).subscribe({
        next: (newPolicy) => {
          this.hotelPolitiques.push(newPolicy);
          this.policyForm.reset();
          this.isAddingPolicy = false;
          console.log('Politique ajoutée avec succès :', newPolicy);
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout de la politique :', error);
        }
      });
      */
    }
  }

  // Supprimer une politique
  deletePolicy(policyId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette politique ?')) {
      // Pour la démonstration, supprimer localement
      this.hotelPolitiques = this.hotelPolitiques.filter(p => p.trackingId !== policyId);
      console.log('Politique supprimée avec succès');

      // En production, décommenter ce code :
      /*
      this.hotelPolicyService.deletePolicy(policyId).subscribe({
        next: () => {
          this.hotelPolitiques = this.hotelPolitiques.filter(p => p.id !== policyId);
          console.log('Politique supprimée avec succès');
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de la politique :', error);
        }
      });
      */
    }
  }

  // Modifier le statut d'une politique
  togglePolicyStatus(policy: any): void {
    policy.isActive = !policy.isActive;
    console.log('Statut de la politique mis à jour :', policy);

    // En production, décommenter ce code :
    /*
    this.hotelPolicyService.togglePolicyStatus(policy.id!, policy.isActive).subscribe({
      next: (updatedPolicy) => {
        const index = this.hotelPolitiques.findIndex(p => p.id === policy.id);
        if (index !== -1) {
          this.hotelPolitiques[index] = updatedPolicy;
        }
        console.log('Statut de la politique mis à jour :', updatedPolicy);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
      }
    });
    */
  }

  // Modifier le statut obligatoire d'une politique
  toggleMandatoryStatus(policy: any): void {
    policy.isMandatory = !policy.isMandatory;
    console.log('Statut obligatoire de la politique mis à jour :', policy);
  }

  // Annuler l'ajout de politique
  cancelAddPolicy(): void {
    this.politiqueForm.reset();
    this.isAddingPolitique = false;
  }

  // Obtenir l'icône selon la catégorie de politique
  getPolicyIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'cancellation': 'fas fa-times-circle',
      'checkin_checkout': 'fas fa-clock',
      'payment': 'fas fa-credit-card',
      'guest_behavior': 'fas fa-users',
      'pet_policy': 'fas fa-paw',
      'smoking': 'fas fa-ban',
      'age_restriction': 'fas fa-birthday-cake',
      'other': 'fas fa-file-contract'
    };
    return icons[category] || 'fas fa-file-contract';
  }

  // Obtenir le nom de la catégorie de politique en français
  getPolicyCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'cancellation': 'Politique d\'annulation',
      'checkin_checkout': 'Check-in / Check-out',
      'payment': 'Politique de paiement',
      'guest_behavior': 'Comportement des invités',
      'pet_policy': 'Politique des animaux',
      'smoking': 'Politique de non-fumeur',
      'age_restriction': 'Restrictions d\'âge',
      'other': 'Autre'
    };
    return categories[category] || category;
  }

  // Obtenir le nom de la priorité en français
  getPriorityName(priority: string): string {
    const priorities: { [key: string]: string } = {
      'low': 'Faible',
      'medium': 'Moyenne',
      'high': 'Élevée',
      'critical': 'Critique'
    };
    return priorities[priority] || priority;
  }


  // Méthodes pour la gestion des chambres
  initializeChambreData(): void {
    // Initialisation simple pour correspondre au formulaire de menu
    this.chambreEquipments = [];
    this.chambreServices = [];
  }

  loadHotelChambres(hotelId: string): void {
    console.log('Chargement des chambres pour l\'hôtel :', hotelId);
    
    this.chambreService.getChambres().subscribe({
      next: (chambres) => {
        // Filtrer les chambres pour cet établissement spécifique
        this.hotelChambres = chambres;
        console.log('Chambres de l\'hôtel chargées :', this.hotelChambres);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des chambres :', error);
        
        Swal.fire({
          icon: 'warning',
          title: 'Données de démonstration',
          text: 'Impossible de charger les chambres depuis le serveur. Affichage des données de démonstration.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  /**
   * Ajouter une nouvelle chambre avec gestion des images
   */
  addChambre(): void {
    if (this.chambreForm.invalid) {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.chambreForm.controls).forEach(key => {
        this.chambreForm.controls[key].markAsTouched();
      });
      return;
    }

    if (!this.hotel) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Informations de l\'hôtel non disponibles.',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (this.selectedChambreImages.length < 2) {
      Swal.fire({
        icon: 'warning',
        title: 'Images requises',
        text: 'Veuillez sélectionner au moins 2 images de la chambre.',
        confirmButtonText: 'OK'
      });
      return;
    }

    this.isSubmittingChambre = true;

    // Créer la chambre
    const chambreRequest: ChambreRequest = {
      ...this.chambreForm.value,
      etablissementTrackingId: this.hotel.trackingId
    };

    this.chambreService.createChambre(chambreRequest).subscribe({
      next: (chambre) => {
        console.log("Chambre créée :", chambre);
        
        // Upload des images de la chambre
        this.uploadChambreImages(chambre.trackingId);
      },
      error: (error) => {
        console.error("Erreur lors de la création de la chambre :", error);
        this.isSubmittingChambre = false;
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la création de la chambre.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  /**
   * Upload des images de la chambre
   */
  private uploadChambreImages(chambreTrackingId: string): void {
    if (this.chambreImageFiles.length === 0) {
      this.showChambreSuccess();
      return;
    }

    const imagesFormData = new FormData();
    this.chambreImageFiles.forEach(file => imagesFormData.append('files', file));
    
    this.chambreService.uploadImageChambre(chambreTrackingId, imagesFormData).subscribe({
      next: (imageUrls) => {
        console.log("Images de la chambre uploadées :", imageUrls);
        this.loadHotelChambres(this.hotel?.trackingId || '');
        this.showChambreSuccess();
      },
      error: (error) => {
        console.error("Erreur lors de l'upload des images :", error);
        this.isSubmittingChambre = false;
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur est survenue lors de l\'upload des images.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  /**
   * Affiche le message de succès pour l'ajout de chambre
   */
  showChambreSuccess(): void {
    this.isSubmittingChambre = false;
    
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
        title: 'Chambre ajoutée !',
        text: 'Votre chambre a été ajoutée avec succès.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
        if (result.isConfirmed) {
          // Réinitialiser le formulaire et recharger les chambres
          this.chambreForm.reset();
          this.selectedChambreImages = [];
          this.chambreImageFiles = [];
          this.isAddingChambre = false;
          
          // Recharger les chambres pour afficher la nouvelle
          if (this.hotel) {
            this.loadHotelChambres(this.hotel.trackingId);
          }
        }
      });
    }, 2000);
  }

  // Supprimer une chambre
  deleteChambre(chambreId: string): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action supprimera définitivement la chambre.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.chambreService.deleteChambre(chambreId).subscribe({
          next: () => {
            // Supprimer de la liste locale
            this.hotelChambres = this.hotelChambres.filter(c => c.trackingId !== chambreId);
            console.log('Chambre supprimée avec succès');
            
            Swal.fire({
              icon: 'success',
              title: 'Supprimé !',
              text: 'La chambre a été supprimée avec succès.',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de la suppression de la chambre :', error);
            
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la suppression de la chambre.',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  // Modifier le statut d'une chambre
  toggleChambreStatus(chambre: any): void {
    const newStatut = chambre.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    const chambreUpdateRequest: ChambreRequest = {
      numero: chambre.numero,
      type: chambre.type,
      prixParNuit: chambre.prixParNuit,
      prixReservation: chambre.prixReservation,
      capacite: chambre.capacite,
      description: chambre.description,
      surface: chambre.surface,
      etage: chambre.etage,
      vue: chambre.vue,
      etat: chambre.etat,
      wifi: chambre.wifi,
      statut: newStatut,
      etablissementTrackingId: chambre.etablissementTrackingId
    };

    this.chambreService.updateChambre(chambre.trackingId, chambreUpdateRequest).subscribe({
      next: (updated) => {
        const index = this.hotelChambres.findIndex(c => c.trackingId === chambre.trackingId);
        if (index !== -1) this.hotelChambres[index] = updated;
        console.log('Statut de la chambre mis à jour :', updated);
        Swal.fire({
          icon: 'success',
          title: 'Statut mis à jour',
          text: `La chambre N°${updated.numero} est maintenant ${updated.statut}.`,
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la mise à jour du statut.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Annuler l'ajout de chambre
  cancelAddChambre(): void {
    this.chambreForm.reset();
    this.selectedChambreImages = [];
    this.chambreImageFiles = [];
    this.isAddingChambre = false;
    this.isSubmittingChambre = false;
  }

  /**
   * Gère la sélection des fichiers images pour les chambres
   */
  onChambreImagesSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    if (!files) return;

    // Limiter à 10 fichiers maximum
    if (files.length > 10) {
      Swal.fire({
        icon: 'warning',
        title: 'Trop d\'images',
        text: 'Vous ne pouvez sélectionner que 10 images maximum.',
        confirmButtonText: 'OK'
      });
      return;
    }

    this.selectedChambreImages = [];
    this.chambreImageFiles = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        Swal.fire({
          icon: 'warning',
          title: 'Fichier invalide',
          text: `Le fichier ${file.name} n'est pas une image valide.`,
          confirmButtonText: 'OK'
        });
        continue;
      }

      // Vérifier la taille (max 5MB par fichier)
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: 'warning',
          title: 'Fichier trop volumineux',
          text: `Le fichier ${file.name} est trop volumineux (max 5MB).`,
          confirmButtonText: 'OK'
        });
        continue;
      }

      // Créer l'aperçu
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedChambreImages.push({
          name: file.name,
          size: this.formatFileSize(file.size),
          preview: e.target.result,
          file: file
        });
        this.chambreImageFiles.push(file);
      };
      reader.readAsDataURL(file);
    }
  }

  /**
   * Supprime une image de la sélection des chambres
   */
  removeChambreImage(index: number): void {
    this.selectedChambreImages.splice(index, 1);
    this.chambreImageFiles.splice(index, 1);
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }


  // Méthodes utilitaires pour l'affichage
  getChambreTypeName(type: string): string {
    const types: { [key: string]: string } = {
      'standard': 'Chambre Standard',
      'deluxe': 'Chambre Deluxe',
      'suite': 'Suite',
      'presidentielle': 'Suite Présidentielle',
      'familiale': 'Chambre Familiale',
      'double': 'Chambre Double',
      'simple': 'Chambre Simple',
      'twin': 'Chambre Twin',
      'executive': 'Chambre Executive',
      'junior_suite': 'Junior Suite'
    };
    return types[type] || type;
  }

  getChambreEtatName(etat: string): string {
    const etats: { [key: string]: string } = {
      'disponible': 'Disponible',
      'occupee': 'Occupée',
      'maintenance': 'En maintenance',
      'nettoyage': 'En nettoyage',
      'hors_service': 'Hors service',
      'reservee': 'Réservée'
    };
    return etats[etat] || etat;
  }

  getVueName(vue: string): string {
    const vues: { [key: string]: string } = {
      'mer': 'Vue sur mer',
      'montagne': 'Vue sur montagne',
      'ville': 'Vue sur ville',
      'jardin': 'Vue sur jardin',
      'piscine': 'Vue sur piscine',
      'cour': 'Vue sur cour',
      'aucune': 'Aucune vue particulière'
    };
    return vues[vue] || vue;
  }

  // Méthodes pour la gestion des politiques hôtel
  loadHotelPolitiques(hotelId: string): void {
    this.politiqueHotelService.getPolitiqueHotelsByEtablissement(hotelId).subscribe({
      next: (politiques) => {
        this.hotelPolitiques = politiques;
        console.log('Politiques chargées depuis l\'API :', politiques);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des politiques :', error);
      }
    });
  }

  addPolitique(): void {
    if (this.politiqueForm.valid && this.hotel) {
      const userToken = localStorage.getItem('userToken');
      const userRole = localStorage.getItem('userRole');
      
      if (!userToken || userRole !== 'GERANT') {
        Swal.fire({
          title: 'Erreur d\'authentification',
          text: 'Vous devez être connecté en tant que gérant pour ajouter une politique.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
        this.router.navigate(['/login']);
        return;
      }

      const politiqueRequest: PolitiqueHotelRequest = {
        titre: this.politiqueForm.value.titre,
        categorie: this.politiqueForm.value.categorie,
        description: this.politiqueForm.value.description,
        contenu: this.politiqueForm.value.contenu,
        priorite: this.politiqueForm.value.priorite,
        applicableA: this.politiqueForm.value.applicableA,
        dateEffet: this.politiqueForm.value.dateEffet,
        dateExpiration: this.politiqueForm.value.dateExpiration,
        statut: this.politiqueForm.value.statut,
        etablissementTrackingId: this.hotel.trackingId
      };

      this.politiqueHotelService.createPolitiqueHotel(politiqueRequest).subscribe({
        next: (politique) => {
          console.log('Politique créée avec succès :', politique);
          if (!this.hotelPolitiques) {
            this.hotelPolitiques = [];
          }
          this.hotelPolitiques.push(politique);
          this.politiqueForm.reset();
          this.isAddingPolitique = false;
          
          Swal.fire({
            title: 'Succès !',
            text: 'La politique a été ajoutée avec succès.',
            icon: 'success',
            confirmButtonText: 'OK'
          });
        },
        error: (error) => {
          console.error('Erreur lors de la création de la politique :', error);
          Swal.fire({
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'ajout de la politique.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
      });
    }
  }

  deletePolitique(politiqueId: string): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action supprimera définitivement la politique.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler'
    }).then((result: SweetAlertResult) => {
      if (result.isConfirmed) {
        this.politiqueHotelService.deletePolitiqueHotel(politiqueId).subscribe({
          next: () => {
            if (!this.hotelPolitiques) {
              this.hotelPolitiques = [];
            }
            this.hotelPolitiques = this.hotelPolitiques.filter(p => p.trackingId !== politiqueId);
            Swal.fire({
              title: 'Supprimé !',
              text: 'La politique a été supprimée avec succès.',
              icon: 'success',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de la suppression de la politique :', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la suppression de la politique.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  togglePolitiqueStatus(politique: PolitiqueHotelResponse): void {
    const politiqueRequest: PolitiqueHotelRequest = {
      titre: politique.titre,
      categorie: politique.categorie,
      description: politique.description,
      contenu: politique.contenu,
      priorite: politique.priorite,
      applicableA: politique.applicableA,
      dateEffet: politique.dateEffet,
      dateExpiration: politique.dateExpiration,
      statut: politique.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF',
      etablissementTrackingId: politique.etablissementTrackingId
    };

    this.politiqueHotelService.updatePolitiqueHotel(politique.trackingId, politiqueRequest).subscribe({
      next: (updatedPolitique) => {
        if (!this.hotelPolitiques) {
          this.hotelPolitiques = [];
        }
        const index = this.hotelPolitiques.findIndex(p => p.trackingId === politique.trackingId);
        if (index !== -1) {
          this.hotelPolitiques[index] = updatedPolitique;
        }
        Swal.fire({
          title: 'Succès !',
          text: `La politique est maintenant ${updatedPolitique.statut === 'ACTIF' ? 'ACTIF' : 'INACTIF'}.`,
          icon: 'success',
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour de la politique :', error);
        Swal.fire({
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la mise à jour de la politique.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  cancelAddPolitique(): void {
    this.politiqueForm.reset();
    this.isAddingPolitique = false;
  }

  getDemoPolitiques(): PolitiqueHotelResponse[] {
    return [
      {
        trackingId: 'demo-policy-1',
        titre: 'Politique d\'annulation',
        categorie: 'annulation',
        description: 'Conditions d\'annulation des réservations',
        contenu: 'Les annulations sont acceptées jusqu\'à 24h avant l\'arrivée sans frais.',
        priorite: 'HAUTE',
        applicableA: 'tous_clients',
        statut: 'ACTIF',
        etablissementTrackingId: this.hotel?.trackingId || ''
      },
      {
        trackingId: 'demo-policy-2',
        titre: 'Politique de non-fumeur',
        categorie: 'non_fumeur',
        description: 'Interdiction de fumer dans l\'établissement',
        contenu: 'Il est strictement interdit de fumer dans toutes les zones intérieures.',
        priorite: 'CRITIQUE',
        applicableA: 'tous_clients',
        statut: 'ACTIF',
        etablissementTrackingId: this.hotel?.trackingId || ''
      }
    ];
  }

  getPolitiqueIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'annulation': 'fas fa-ban',
      'checkin_checkout': 'fas fa-clock',
      'paiement': 'fas fa-credit-card',
      'comportement_invites': 'fas fa-users',
      'politique_animaux': 'fas fa-paw',
      'non_fumeur': 'fas fa-smoking-ban',
      'restrictions_age': 'fas fa-child',
      'autre': 'fas fa-file-contract'
    };
    return icons[category] || 'fas fa-file-contract';
  }

  getPolitiqueCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'annulation': 'Politique d\'annulation',
      'checkin_checkout': 'Check-in / Check-out',
      'paiement': 'Politique de paiement',
      'comportement_invites': 'Comportement des invités',
      'politique_animaux': 'Politique des animaux',
      'non_fumeur': 'Politique de non-fumeur',
      'restrictions_age': 'Restrictions d\'âge',
      'autre': 'Autre'
    };
    return categories[category] || category;
  }

  getPrioriteName(priorite: string): string {
    const priorites: { [key: string]: string } = {
      'CRITIQUE': 'Critique',
      'HAUTE': 'Élevée',
      'MOYENNE': 'Moyenne',
      'FAIBLE': 'Faible'
    };
    return priorites[priorite] || priorite;
  }

  getApplicableToName(applicableA: string): string {
    const applicable: { [key: string]: string } = {
      'tous_clients': 'Tous les clients',
      'clients_nationaux': 'Clients nationaux',
      'clients_internationaux': 'Clients internationaux',
      'reservations_groupe': 'Réservations de groupe',
      'reservations_entreprise': 'Réservations d\'entreprise'
    };
    return applicable[applicableA] || applicableA;
  }

  // Nouvelles méthodes pour la gestion des cartes
  viewChambreDetails(chambre: any): void {
    console.log('Voir détails de la chambre :', chambre);
    this.selectedChambre = chambre;
    this.modalCurrentImageIndex = 0; // Réinitialiser l'index du modal
    this.isChambreModalOpen = true;
  }

  closeChambreModal(): void {
    this.isChambreModalOpen = false;
    this.selectedChambre = null;
  }

  // Méthodes pour le modal de politique
  viewPolitiqueDetails(politique: PolitiqueHotelResponse): void {
    console.log('Voir détails de la politique :', politique);
    this.selectedPolitique = politique;
    this.isPolitiqueModalOpen = true;
  }

  closePolitiqueModal(): void {
    this.isPolitiqueModalOpen = false;
    this.selectedPolitique = null;
  }

  formatPolitiqueContent(content: string | undefined): string {
    if (!content) return '';
    return content.replace(/\n/g, '<br>');
  }

  // Méthodes pour le modal d'équipement
  viewEquipementDetails(equipement: EquipementHotelResponse): void {
    console.log('Voir détails de l\'équipement :', equipement);
    this.selectedEquipement = equipement;
    this.isEquipementModalOpen = true;
  }

  closeEquipementModal(): void {
    this.isEquipementModalOpen = false;
    this.selectedEquipement = null;
  }

  // Méthodes pour le modal de service
  viewServiceDetails(service: HotelServiceResponse): void {
    console.log('Voir détails du service :', service);
    this.selectedService = service;
    this.isServiceModalOpen = true;
  }

  closeServiceModal(): void {
    this.isServiceModalOpen = false;
    this.selectedService = null;
  }

  editChambre(chambre: any): void {
    console.log('Modifier la chambre :', chambre);
    // TODO: Implémenter la logique pour modifier la chambre
    // Remplir le formulaire avec les données de la chambre
    this.chambreForm.patchValue({
      numero: chambre.numero,
      type: chambre.type,
      prixParNuit: chambre.prixParNuit,
      capacite: chambre.capacite,
      description: chambre.description,
      surface: chambre.surface,
      etage: chambre.etage,
      vue: chambre.vue,
      etat: chambre.etat,
      wifi: chambre.wifi || false
    });
    this.isAddingChambre = true;
  }

  // Méthodes pour gérer la navigation du carousel des chambres
  getCurrentImageIndex(chambreId: string): number {
    return this.chambreCurrentImages[chambreId] || 0;
  }

  setCurrentImageIndex(chambreId: string, index: number): void {
    this.chambreCurrentImages[chambreId] = index;
  }

  previousImage(chambreId: string, totalImages: number): void {
    const currentIndex = this.getCurrentImageIndex(chambreId);
    const newIndex = currentIndex > 0 ? currentIndex - 1 : totalImages - 1;
    this.setCurrentImageIndex(chambreId, newIndex);
  }

  nextImage(chambreId: string, totalImages: number): void {
    const currentIndex = this.getCurrentImageIndex(chambreId);
    const newIndex = currentIndex < totalImages - 1 ? currentIndex + 1 : 0;
    this.setCurrentImageIndex(chambreId, newIndex);
  }

  goToImage(chambreId: string, index: number): void {
    this.setCurrentImageIndex(chambreId, index);
  }

  // Méthodes spécifiques pour le carrousel du modal
  getModalCurrentImageIndex(): number {
    return this.modalCurrentImageIndex;
  }

  setModalCurrentImageIndex(index: number): void {
    this.modalCurrentImageIndex = index;
  }

  previousModalImage(totalImages: number): void {
    const newIndex = this.modalCurrentImageIndex > 0 ? this.modalCurrentImageIndex - 1 : totalImages - 1;
    this.setModalCurrentImageIndex(newIndex);
  }

  nextModalImage(totalImages: number): void {
    const newIndex = this.modalCurrentImageIndex < totalImages - 1 ? this.modalCurrentImageIndex + 1 : 0;
    this.setModalCurrentImageIndex(newIndex);
  }

  goToModalImage(index: number): void {
    this.setModalCurrentImageIndex(index);
  }

}
