import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { EtablissementResponse } from '../../models/EtablissementResponse';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { HotelServiceService } from '../../services/hotel-service/hotel-service.service';
import { HotelServiceRequest } from '../../models/HotelServiceRequest';
import { HotelServiceResponse } from '../../models/HotelServiceResponse';
import { PolitiqueHotelService } from '../../services/politique-hotel/politique-hotel.service';
import { PolitiqueHotelRequest } from '../../models/PolitiqueHotelRequest';
import { PolitiqueHotelResponse } from '../../models/PolitiqueHotelResponse';
import { EquipementHotelService } from '../../services/equipement-hotel/equipement-hotel.service';
import { EquipementHotelRequest } from '../../models/EquipementHotelRequest';
import { EquipementHotelResponse } from '../../models/EquipementHotelResponse';
import { ChambreService } from '../../services/chambre/chambre';
import { ChambreRequest } from '../../models/ChambreRequest';
import { environment } from '../../../environments/environment.development';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth/auth';
import { Utilisateur } from '../../models/Utilisateur';
import { ReservationChambreRequest } from '../../models/ReservationChambreRequest';
import { ReservationChambreResponse } from '../../models/ReservationChambreResponse';
import { ReservationChambreService } from '../../services/reservationChambre/reservation-chambre';
import { ServiceReservationChambreService } from '../../services/serviceReservationChambre/service-reservation-chambre';
import { ServiceReservationChambreRequest } from '../../models/ServiceReservationChambreRequest';
import { NotificationService } from '../../services/notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';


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
  oUtilisateur: Utilisateur = {} as Utilisateur;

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
  // Calendrier des réservations (modal chambre)
  isCalendarLoading: boolean = false;
  calendarCurrentDate: Date = new Date();
  calendarWeeks: { date: Date; isCurrentMonth: boolean; isReserved: boolean; isPast: boolean }[][] = [];
  chambreReservedIntervals: { start: Date; end: Date }[] = [];

  // Modal réservation
  selectedChambreForReservation: any | null = null;
  isReservationModalOpen: boolean = false;
  reservationForm: FormGroup;

  // Modal paiement
  isPaymentModalOpen: boolean = false;
  paymentForm: FormGroup;
  mobileMoneyForm: FormGroup;

  // Services sélectionnés pour la réservation
  selectedServices: any[] = [];
  availableServices: any[] = [];

  // Getter pour accéder au FormArray des services
  get selectedServicesFormArray(): FormArray {
    return this.reservationForm.get('selectedServices') as FormArray;
  }

  // Synchroniser les données du FormArray avec selectedServices
  syncFormArrayWithSelectedServices(): void {
    this.selectedServicesFormArray.clear();
    this.selectedServices.forEach(service => {
      const serviceFormGroup = this.fb.group({
        trackingId: [service.trackingId],
        nom: [service.nom],
        prix: [service.prix],
        typePrix: [service.typePrix],
        nombreJours: [service.nombreJours, [Validators.required, Validators.min(1)]],
        total: [service.total]
      });
      this.selectedServicesFormArray.push(serviceFormGroup);
    });
  }

  // Obtenir les données des services depuis le FormArray
  getSelectedServicesFromFormArray(): any[] {
    return this.selectedServicesFormArray.controls.map(control => ({
      trackingId: control.get('trackingId')?.value,
      nom: control.get('nom')?.value,
      prix: control.get('prix')?.value,
      typePrix: control.get('typePrix')?.value,
      nombreJours: control.get('nombreJours')?.value,
      total: control.get('total')?.value
    }));
  }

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
    private serviceAuth: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private reservationChambreService: ReservationChambreService,
    private serviceReservationChambreService: ServiceReservationChambreService,
    private notificationService: NotificationService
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

    // Initialisation du formulaire de réservation
    this.reservationForm = this.fb.group({
      dateArrivee: ['', Validators.required],
      dateDepart: ['', Validators.required],
      heureArrivee: ['12:30'],
      heureDepart: ['16:30'],
      nombreAdultes: [2, Validators.required],
      nombreEnfants: [0],
      nomComplet: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.minLength(8)]],
      moyenPaiement: ['especes'],
      commentaires: [''],
      // FormArray pour gérer les services sélectionnés
      selectedServices: this.fb.array([])
    });

    // Initialisation du formulaire de paiement par carte
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{4}\s\d{4}\s\d{4}\s\d{4}$/)]],
      expiryMonth: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])$/)]],
      expiryYear: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]],
      cardHolderName: ['', [Validators.required, Validators.minLength(2)]]
    });

    // Initialisation du formulaire Mobile Money
    this.mobileMoneyForm = this.fb.group({
      operator: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\+225\s\d{2}\s\d{2}\s\d{2}\s\d{2}$/)]]
    });
  }

  ngOnInit(): void {
    this.serviceAuth.currentUser$.subscribe(user => {
      if (user) {
        this.oUtilisateur = user;
        console.log("Utilisateur récupéré :", this.oUtilisateur);
      }
      });
    this.loadHotelDetails();
    this.initializeChambreData();

    // Écouter les changements de dates pour recalculer les totaux des services
    this.reservationForm.get('dateArrivee')?.valueChanges.subscribe(() => {
      this.recalculateAllServiceTotals();
    });

    this.reservationForm.get('dateDepart')?.valueChanges.subscribe(() => {
      this.recalculateAllServiceTotals();
    });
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
      prixReservation: chambre.prixReservation || chambre.prixParNuit,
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
    // Initialiser le calendrier pour cette chambre
    this.calendarCurrentDate = new Date();
    this.loadChambreReservations(chambre.trackingId);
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

  // ========= Calendrier réservations (détails chambre) =========
  private loadChambreReservations(chambreTrackingId: string): void {
    this.isCalendarLoading = true;
    this.chambreReservedIntervals = [];
    this.reservationChambreService.getReservations().subscribe({
      next: (reservations: ReservationChambreResponse[]) => {
        const roomReservations = reservations.filter(r => r.chambreId === chambreTrackingId);
        
        // Vérifier les conflits entre les réservations existantes
        this.detectExistingConflicts(roomReservations);
        
        // Filtrer les réservations actives (date de départ > maintenant)
        const now = new Date();
        const activeReservations = roomReservations.filter(r => {
          const dateDepart = new Date(r.dateDepart);
          const heureDepart = r.heureDepart || '16:30'; // Heure par défaut
          const [hours, minutes] = heureDepart.split(':').map(Number);
          dateDepart.setHours(hours, minutes, 0, 0);
          
          return dateDepart > now;
        });
        
        console.log('📅 Réservations actives pour le calendrier:', activeReservations);
        
        this.chambreReservedIntervals = activeReservations.map(r => ({
          start: new Date(r.dateArrivee),
          end: new Date(r.dateDepart)
        }));
        this.buildCalendarWeeks();
        this.isCalendarLoading = false;
      },
      error: () => {
        // En cas d'erreur, construire quand même le calendrier vide
        this.buildCalendarWeeks();
        this.isCalendarLoading = false;
      }
    });
  }

  private buildCalendarWeeks(): void {
    const reference = new Date(this.calendarCurrentDate.getFullYear(), this.calendarCurrentDate.getMonth(), 1);
    const startDay = new Date(reference);
    // Commencer au lundi de la semaine contenant le 1er du mois
    const dayOfWeek = (startDay.getDay() + 6) % 7; // 0 = lundi
    startDay.setDate(startDay.getDate() - dayOfWeek);

    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const weeks: { date: Date; isCurrentMonth: boolean; isReserved: boolean; isPast: boolean }[][] = [];
    for (let w = 0; w < 6; w++) {
      const week: { date: Date; isCurrentMonth: boolean; isReserved: boolean; isPast: boolean }[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(startDay);
        date.setDate(startDay.getDate() + (w * 7 + d));
        const isCurrentMonth = date.getMonth() === reference.getMonth();
        const isPast = date < today;
        const isReserved = this.isDateInReservedIntervals(date);
        week.push({ date, isCurrentMonth, isReserved, isPast });
      }
      weeks.push(week);
    }
    this.calendarWeeks = weeks;
  }

  private isDateInReservedIntervals(date: Date): boolean {
    const now = new Date();
    
    // Considérer réservé si date ∈ [start, end] (départ inclus)
    // MAIS seulement si la réservation est encore active (date de départ > maintenant)
    for (const interval of this.chambreReservedIntervals) {
      const start = new Date(interval.start);
      const end = new Date(interval.end);
      
      // Vérifier si la réservation est encore active
      if (end > now) {
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        if (date >= start && date <= end) {
          return true;
        }
      }
    }
    return false;
  }

  previousCalendarMonth(): void {
    this.calendarCurrentDate = new Date(this.calendarCurrentDate.getFullYear(), this.calendarCurrentDate.getMonth() - 1, 1);
    this.buildCalendarWeeks();
  }

  nextCalendarMonth(): void {
    this.calendarCurrentDate = new Date(this.calendarCurrentDate.getFullYear(), this.calendarCurrentDate.getMonth() + 1, 1);
    this.buildCalendarWeeks();
  }

  // Validation stricte AVANT soumission de la réservation
  private validateReservationBeforeSubmission(chambreTrackingId: string, dateArrivee: Date, dateDepart: Date): void {
    console.log('🔍 Validation des conflits pour la chambre:', chambreTrackingId);
    console.log('📅 Dates de la nouvelle réservation:', dateArrivee, '→', dateDepart);
    
    // Récupérer toutes les réservations existantes pour cette chambre
    this.reservationChambreService.getReservations().subscribe({
      next: (reservations: ReservationChambreResponse[]) => {
        console.log('📋 Toutes les réservations récupérées:', reservations);
        
        const roomReservations = reservations.filter(r => r.chambreId === chambreTrackingId);
        console.log('🏨 Réservations pour cette chambre:', roomReservations);
        
        // Récupérer les heures de la nouvelle réservation
        const heureArrivee = this.reservationForm.value.heureArrivee || '12:30';
        const heureDepart = this.reservationForm.value.heureDepart || '16:30';
        
        console.log('⏰ Heures de la nouvelle réservation:', heureArrivee, '→', heureDepart);
        
        // Vérifier chaque réservation existante
        let hasConflict = false;
        let conflictDetails = '';
        
        for (const reservation of roomReservations) {
          console.log('🔍 Vérification contre la réservation existante:', reservation);
          
          const existingStart = new Date(reservation.dateArrivee);
          const existingEnd = new Date(reservation.dateDepart);
          
          // Ajouter les heures aux dates existantes
          if (reservation.heureArrivee) {
            const [hours, minutes] = reservation.heureArrivee.split(':').map(Number);
            existingStart.setHours(hours, minutes, 0, 0);
          } else {
            existingStart.setHours(12, 30, 0, 0); // Heure par défaut
          }
          
          if (reservation.heureDepart) {
            const [hours, minutes] = reservation.heureDepart.split(':').map(Number);
            existingEnd.setHours(hours, minutes, 0, 0);
          } else {
            existingEnd.setHours(16, 30, 0, 0); // Heure par défaut
          }
          
          // Créer les dates/heures de la nouvelle réservation
          const newStart = new Date(dateArrivee);
          const newEnd = new Date(dateDepart);
          
          // Ajouter les heures à la nouvelle réservation
          const [newHoursArrivee, newMinutesArrivee] = heureArrivee.split(':').map(Number);
          const [newHoursDepart, newMinutesDepart] = heureDepart.split(':').map(Number);
          
          newStart.setHours(newHoursArrivee, newMinutesArrivee, 0, 0);
          newEnd.setHours(newHoursDepart, newMinutesDepart, 0, 0);
          
          console.log('📊 Comparaison des dates:');
          console.log('  - Réservation existante:', existingStart, '→', existingEnd);
          console.log('  - Nouvelle réservation:', newStart, '→', newEnd);
          
          // Vérifier les conflits avec une logique simplifiée et plus robuste
          const hasOverlap = this.hasDateOverlap(newStart, newEnd, existingStart, existingEnd);
          
          console.log('⚠️ Chevauchement détecté:', hasOverlap);
          
          if (hasOverlap) {
            hasConflict = true;
            conflictDetails = `
              <div class="text-start">
                <p><strong>🚫 Conflit de réservation détecté !</strong></p>
                <div class="alert alert-danger">
                  <p><strong>Réservation existante :</strong></p>
                  <ul class="mb-2">
                    <li><strong>Dates :</strong> ${reservation.dateArrivee} → ${reservation.dateDepart}</li>
                    <li><strong>Heures :</strong> ${reservation.heureArrivee || '12:30'} → ${reservation.heureDepart || '16:30'}</li>
                  </ul>
                  
                  <p><strong>Nouvelle réservation :</strong></p>
                  <ul class="mb-3">
                    <li><strong>Dates :</strong> ${dateArrivee.toISOString().split('T')[0]} → ${dateDepart.toISOString().split('T')[0]}</li>
                    <li><strong>Heures :</strong> ${heureArrivee} → ${heureDepart}</li>
                  </ul>
                  
                  <p class="text-danger"><strong>❌ Cette chambre est déjà réservée pour cette période !</strong></p>
                  <p class="text-dark">Veuillez choisir d'autres dates ou une autre chambre.</p>
                </div>
              </div>
            `;
            break;
          }
        }
        
        if (hasConflict) {
          console.log('🚫 Conflit détecté - Blocage de la réservation');
          // BLOQUER la réservation - afficher l'erreur et ne pas procéder
          Swal.fire({
            icon: 'error',
            title: 'Réservation impossible',
            html: conflictDetails,
            confirmButtonText: 'Compris',
            width: '700px',
            allowOutsideClick: false
          });
          return; // IMPORTANT: Ne pas procéder à la réservation
        } else {
          console.log('✅ Aucun conflit détecté - Procéder à la réservation');
          // Aucun conflit détecté - procéder à la réservation
          this.proceedWithReservation();
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors de la récupération des réservations:', error);
        // En cas d'erreur de récupération, bloquer par sécurité
        Swal.fire({
          icon: 'error',
          title: 'Erreur de validation',
          text: 'Impossible de vérifier les disponibilités. Veuillez réessayer.',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Vérifier les conflits de réservation pour une chambre donnée (avec heures)
  private checkReservationConflicts(chambreTrackingId: string, dateArrivee: Date, dateDepart: Date): void {
    // Récupérer toutes les réservations existantes pour cette chambre
    this.reservationChambreService.getReservations().subscribe({
      next: (reservations: ReservationChambreResponse[]) => {
        const roomReservations = reservations.filter(r => r.chambreId === chambreTrackingId);
        
        // Récupérer les heures de la nouvelle réservation
        const heureArrivee = this.reservationForm.value.heureArrivee || '14:00';
        const heureDepart = this.reservationForm.value.heureDepart || '12:00';
        
        // Vérifier chaque réservation existante
        let hasConflict = false;
        for (const reservation of roomReservations) {
          const existingStart = new Date(reservation.dateArrivee);
          const existingEnd = new Date(reservation.dateDepart);
          
          // Ajouter les heures aux dates existantes
          if (reservation.heureArrivee) {
            const [hours, minutes] = reservation.heureArrivee.split(':').map(Number);
            existingStart.setHours(hours, minutes, 0, 0);
          } else {
            existingStart.setHours(14, 0, 0, 0); // Heure par défaut
          }
          
          if (reservation.heureDepart) {
            const [hours, minutes] = reservation.heureDepart.split(':').map(Number);
            existingEnd.setHours(hours, minutes, 0, 0);
          } else {
            existingEnd.setHours(12, 0, 0, 0); // Heure par défaut
          }
          
          // Créer les dates/heures de la nouvelle réservation
          const newStart = new Date(dateArrivee);
          const newEnd = new Date(dateDepart);
          
          // Ajouter les heures à la nouvelle réservation
          const [newHoursArrivee, newMinutesArrivee] = heureArrivee.split(':').map(Number);
          const [newHoursDepart, newMinutesDepart] = heureDepart.split(':').map(Number);
          
          newStart.setHours(newHoursArrivee, newMinutesArrivee, 0, 0);
          newEnd.setHours(newHoursDepart, newMinutesDepart, 0, 0);
          
          // Vérifier les conflits avec les heures précises :
          // 1. Nouvelle arrivée pendant une réservation existante (même jour, heure d'arrivée pendant la période)
          // 2. Nouveau départ pendant une réservation existante (même jour, heure de départ pendant la période)
          // 3. Chevauchement complet des périodes
          // 4. Même jour de départ/arrivée avec chevauchement d'heures
          if (
            // Nouvelle arrivée pendant une réservation existante
            (newStart >= existingStart && newStart < existingEnd) ||
            // Nouveau départ pendant une réservation existante
            (newEnd > existingStart && newEnd <= existingEnd) ||
            // Nouvelle réservation englobe une existante
            (newStart <= existingStart && newEnd >= existingEnd) ||
            // Réservation existante englobe la nouvelle
            (newStart >= existingStart && newEnd <= existingEnd) ||
            // Même jour de départ/arrivée avec chevauchement d'heures
            (this.isSameDay(newStart, existingEnd) && newStart < existingEnd) ||
            (this.isSameDay(newEnd, existingStart) && newEnd > existingStart)
          ) {
            hasConflict = true;
            break;
          }
        }
        
        if (hasConflict) {
          Swal.fire({
            icon: 'error',
            title: 'Conflit de réservation',
            text: 'Cette chambre est déjà réservée pour cette période (dates et heures). Veuillez choisir d\'autres dates ou heures.',
            confirmButtonText: 'OK'
          });
        } else {
          // Aucun conflit, procéder à la réservation
          this.proceedWithReservation();
        }
      },
      error: () => {
        // En cas d'erreur, procéder quand même pour éviter de bloquer
        this.proceedWithReservation();
      }
    });
  }

  // Vérifier si deux dates sont le même jour
  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  // Méthode simplifiée et robuste pour détecter les chevauchements de dates
  private hasDateOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
    console.log('🔍 Vérification de chevauchement:');
    console.log('  Période 1:', start1, '→', end1);
    console.log('  Période 2:', start2, '→', end2);
    
    // Logique simple : deux périodes se chevauchent si :
    // - La fin de la première est après le début de la seconde ET
    // - Le début de la première est avant la fin de la seconde
    const hasOverlap = start1 < end2 && end1 > start2;
    
    console.log('  Résultat:', hasOverlap ? 'CHEVAUCHEMENT DÉTECTÉ' : 'Aucun chevauchement');
    
    return hasOverlap;
  }

  // Détecter les conflits entre les réservations existantes
  private detectExistingConflicts(reservations: ReservationChambreResponse[]): void {
    if (reservations.length < 2) return; // Pas de conflit possible avec moins de 2 réservations
    
    const conflicts: string[] = [];
    
    for (let i = 0; i < reservations.length; i++) {
      for (let j = i + 1; j < reservations.length; j++) {
        const res1 = reservations[i];
        const res2 = reservations[j];
        
        // Vérifier le chevauchement entre les deux réservations
        if (this.hasReservationOverlap(res1, res2)) {
          conflicts.push(
            `Conflit détecté entre les réservations ${res1.trackingId} (${res1.dateArrivee} - ${res1.dateDepart}) et ${res2.trackingId} (${res2.dateArrivee} - ${res2.dateDepart})`
          );
        }
      }
    }
    
    // Afficher les conflits détectés
    if (conflicts.length > 0) {
      console.warn('⚠️ Conflits de réservation détectés:', conflicts);
      
      // Afficher une alerte à l'utilisateur
      Swal.fire({
        icon: 'warning',
        title: 'Conflits de réservation détectés',
        html: `
          <div class="text-start">
            <p><strong>Attention :</strong> Des conflits ont été détectés dans les réservations existantes :</p>
            <ul class="text-danger">
              ${conflicts.map(conflict => `<li>${conflict}</li>`).join('')}
            </ul>
            <p class="text-muted">Veuillez contacter l'administrateur pour résoudre ces conflits.</p>
          </div>
        `,
        confirmButtonText: 'Compris',
        width: '600px'
      });
    }
  }

  // Vérifier s'il y a un chevauchement entre deux réservations
  private hasReservationOverlap(res1: ReservationChambreResponse, res2: ReservationChambreResponse): boolean {
    const start1 = new Date(res1.dateArrivee);
    const end1 = new Date(res1.dateDepart);
    const start2 = new Date(res2.dateArrivee);
    const end2 = new Date(res2.dateDepart);
    
    // Ajouter les heures si disponibles
    if (res1.heureArrivee) {
      const [hours, minutes] = res1.heureArrivee.split(':').map(Number);
      start1.setHours(hours, minutes, 0, 0);
    } else {
      start1.setHours(14, 0, 0, 0); // Heure par défaut
    }
    
    if (res1.heureDepart) {
      const [hours, minutes] = res1.heureDepart.split(':').map(Number);
      end1.setHours(hours, minutes, 0, 0);
    } else {
      end1.setHours(12, 0, 0, 0); // Heure par défaut
    }
    
    if (res2.heureArrivee) {
      const [hours, minutes] = res2.heureArrivee.split(':').map(Number);
      start2.setHours(hours, minutes, 0, 0);
    } else {
      start2.setHours(14, 0, 0, 0); // Heure par défaut
    }
    
    if (res2.heureDepart) {
      const [hours, minutes] = res2.heureDepart.split(':').map(Number);
      end2.setHours(hours, minutes, 0, 0);
    } else {
      end2.setHours(12, 0, 0, 0); // Heure par défaut
    }
    
    // Vérifier les chevauchements
    return (
      // Chevauchement partiel
      (start1 < end2 && end1 > start2) ||
      // Même jour avec chevauchement d'heures
      (this.isSameDay(start1, end2) && start1 < end2) ||
      (this.isSameDay(end1, start2) && end1 > start2)
    );
  }

  // Méthodes pour le modal de réservation
  openReservationModal(chambre: any): void {
    console.log('Ouverture du modal de réservation pour la chambre :', chambre);
    this.selectedChambreForReservation = chambre;
    this.isReservationModalOpen = true;
    
    // Charger les services disponibles pour cet hôtel
    this.loadAvailableServices();
    
    // Réinitialiser les services sélectionnés
    this.selectedServices = [];
    
    // Réinitialiser le FormArray des services
    while (this.selectedServicesFormArray.length !== 0) {
      this.selectedServicesFormArray.removeAt(0);
    }
    
    // Date d'aujourd'hui pour la date d'arrivée par défaut
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    
    // Réinitialiser le formulaire avec les valeurs par défaut et les données utilisateur
    this.reservationForm.reset({
      dateArrivee: todayString, // Date d'aujourd'hui par défaut
      heureArrivee: '12:30',
      heureDepart: '16:30',
      nombreAdultes: 2,
      nombreEnfants: 0,
      moyenPaiement: 'especes',
      // Remplir avec les données de l'utilisateur connecté
      nomComplet: this.oUtilisateur?.nom && this.oUtilisateur?.prenom 
        ? `${this.oUtilisateur.nom} ${this.oUtilisateur.prenom}` 
        : '',
      email: this.oUtilisateur?.email || '',
      telephone: this.oUtilisateur?.telephone || ''
    });
    
  }

  closeReservationModal(): void {
    this.isReservationModalOpen = false;
    this.selectedChambreForReservation = null;
    this.selectedServices = [];
    this.reservationForm.reset();
  }

  // Charger les services disponibles pour la réservation
  loadAvailableServices(): void {
    // Filtrer les services actifs (gratuits et payants)
    this.availableServices = this.hotelServices.filter(service => 
      service.statut === 'ACTIF'
    );
    console.log('Tous les services de l\'hôtel :', this.hotelServices);
    console.log('Services disponibles pour la réservation :', this.availableServices);
  }

  // Ajouter un service à la réservation
  addServiceToReservation(service: any): void {
    const existingService = this.selectedServices.find(s => s.trackingId === service.trackingId);
    if (!existingService) {
      const newService = {
        ...service,
        nombreJours: 1,
        nombrePersonnes: 1, // Initialiser le nombre de personnes à 1 par défaut
        total: 0 // Initialiser le total
      };
      this.updateServiceTotal(newService);
      this.selectedServices.push(newService);
      
      // Synchroniser avec le FormArray
      this.syncFormArrayWithSelectedServices();
      
      console.log('Service ajouté à la réservation :', newService);
    }
  }

  // Supprimer un service de la réservation
  removeServiceFromReservation(serviceId: string): void {
    // Supprimer du tableau selectedServices
    this.selectedServices = this.selectedServices.filter(s => s.trackingId !== serviceId);
    
    // Synchroniser avec le FormArray
    this.syncFormArrayWithSelectedServices();
    
    console.log('Service supprimé de la réservation :', serviceId);
  }

  // Modifier la quantité d'un service
  updateServiceDays(serviceId: string, nombreJours: number): void {
    const service = this.selectedServices.find(s => s.trackingId === serviceId);
    if (service) {
      const maxDays = this.calculateNights();
      service.nombreJours = Math.max(1, Math.min(nombreJours, maxDays));
    }
  }


  // Gérer le changement de nombre de jours via l'input
  onServiceDaysChange(serviceId: string, newValue: number): void {
    const serviceIndex = this.selectedServices.findIndex(s => s.trackingId === serviceId);
    if (serviceIndex !== -1) {
      const maxDays = this.calculateNights();
      // Valider la valeur : minimum 1, maximum nombre de nuits
      const validValue = Math.max(1, Math.min(newValue || 1, maxDays));
      
      // Créer un nouvel objet service avec les valeurs mises à jour
      const updatedService = {
        ...this.selectedServices[serviceIndex],
        nombreJours: validValue
      };
      
      // Mettre à jour le total du service
      this.updateServiceTotal(updatedService);
      
      // Remplacer l'ancien service par le nouveau dans le tableau
      this.selectedServices[serviceIndex] = updatedService;
      
      // Synchroniser avec le FormArray
      this.syncFormArrayWithSelectedServices();
      
      // Forcer la détection de changement Angular
      this.triggerChangeDetection();
      
      console.log(`Service ${updatedService.nom}: ${updatedService.prix} FCFA × ${updatedService.nombreJours} jours × ${updatedService.nombrePersonnes || 1} personnes = ${updatedService.total} FCFA`);
    }
  }

  // Calculer le nombre total de personnes (adultes + enfants)
  getTotalPersons(): number {
    const nombreAdultes = parseInt(this.reservationForm.value.nombreAdultes) || 2;
    const nombreEnfants = parseInt(this.reservationForm.value.nombreEnfants) || 0;
    return nombreAdultes + nombreEnfants;
  }

  // Gérer le changement de nombre de personnes via l'input
  onServicePersonsChange(serviceId: string, newValue: number): void {
    const serviceIndex = this.selectedServices.findIndex(s => s.trackingId === serviceId);
    if (serviceIndex !== -1) {
      const maxPersons = this.getTotalPersons();
      // Valider la valeur : minimum 1, maximum nombre total de personnes
      const validValue = Math.max(1, Math.min(newValue || 1, maxPersons));
      
      // Créer un nouvel objet service avec les valeurs mises à jour
      const updatedService = {
        ...this.selectedServices[serviceIndex],
        nombrePersonnes: validValue
      };
      
      // Mettre à jour le total du service
      this.updateServiceTotal(updatedService);
      
      // Remplacer l'ancien service par le nouveau dans le tableau
      this.selectedServices[serviceIndex] = updatedService;
      
      // Synchroniser avec le FormArray
      this.syncFormArrayWithSelectedServices();
      
      // Forcer la détection de changement Angular
      this.triggerChangeDetection();
      
      console.log(`Service ${updatedService.nom}: ${updatedService.prix} FCFA × ${updatedService.nombreJours} jours × ${updatedService.nombrePersonnes} personnes = ${updatedService.total} FCFA`);
    }
  }

  // Forcer la détection de changement Angular
  private triggerChangeDetection(): void {
    // Créer un nouveau tableau pour forcer la détection de changement
    this.selectedServices = [...this.selectedServices];
    // Forcer la détection de changement Angular
    this.cdr.detectChanges();
    console.log('Détection de changement déclenchée, selectedServices mis à jour:', this.selectedServices);
  }

  // Mettre à jour le total d'un service
  updateServiceTotal(service: any): void {
    if (service.typePrix === 'PAYANT') {
      const nombrePersonnes = service.nombrePersonnes || 1;
      
      service.total = service.prix * service.nombreJours * nombrePersonnes;
      console.log(`Calcul du total pour ${service.nom}: ${service.prix} × ${service.nombreJours} jours × ${nombrePersonnes} personnes = ${service.total}`);
    } else {
      service.total = 0;
      console.log(`Service gratuit ${service.nom}: total = 0`);
    }
  }

  // Recalculer tous les totaux des services
  recalculateAllServiceTotals(): void {
    this.selectedServices.forEach(service => {
      this.updateServiceTotal(service);
    });
    // Forcer la détection de changement Angular
    this.triggerChangeDetection();
  }

  // Calculer le total des services
  calculateServicesTotal(): number {
    const total = this.selectedServices.reduce((total, service) => {
      // Utiliser le total calculé du service
      return total + (service.total || 0);
    }, 0);
    console.log('Calcul du total des services:', total, 'pour', this.selectedServices.length, 'services');
    return total;
  }

  // Vérifier si un service est déjà sélectionné
  isServiceSelected(serviceId: string): boolean {
    return this.selectedServices.some(s => s.trackingId === serviceId);
  }

  // Calculer le montant à payer à l'arrivée (hébergement + services)
  calculateAmountToPayOnArrival(): number {
    if (!this.selectedChambreForReservation) {
      return 0;
    }
    
    const sousTotal = this.calculateSubtotal();
    const servicesTotal = this.calculateServicesTotal();
    
    return sousTotal + servicesTotal;
  }

  // Obtenir la date minimum (aujourd'hui)
  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Obtenir la date maximum (7 jours à partir d'aujourd'hui)
  getMaxDate(): string {
    const today = new Date();
    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + 7);
    return maxDate.toISOString().split('T')[0];
  }

  formatDate(dateString: string): string {
    if (!dateString) {
      return '';
    }
    
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}-${month}-${year}`;
  }

  calculateNights(): number {
    const dateArrivee = this.reservationForm.value.dateArrivee;
    const dateDepart = this.reservationForm.value.dateDepart;
    
    if (!dateArrivee || !dateDepart) {
      return 0;
    }
    
    const arrivee = new Date(dateArrivee);
    const depart = new Date(dateDepart);
    const diffTime = Math.abs(depart.getTime() - arrivee.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
  }

  calculateSubtotal(): number {
    if (!this.selectedChambreForReservation) {
      return 0;
    }
    
    const prixParNuit = this.selectedChambreForReservation.prixParNuit || 0;
    const nombreNuits = this.calculateNights();
    const nombreAdultes = this.reservationForm.value.nombreAdultes || 2;
    const nombreEnfants = this.reservationForm.value.nombreEnfants || 0;
    
    // Calcul du prix de base
    let prixTotal = prixParNuit * nombreNuits;
    
    // Application des contraintes de prix
    let tauxSupplement = 0;
    
    // +20% si plus de 2 adultes
    if (nombreAdultes > 2) {
      tauxSupplement += 0.20;
    }
    
    // +30% s'il y a plus d'un enfant
    if (nombreEnfants > 1) {
      tauxSupplement += 0.30;
    }
    
    // Application du supplément
    if (tauxSupplement > 0) {
      prixTotal += prixTotal * tauxSupplement;
    }
    
    console.log('Calcul du sous-total avec contraintes:', {
      prixParNuit,
      nombreNuits,
      nombreAdultes,
      nombreEnfants,
      tauxSupplement: (tauxSupplement * 100) + '%',
      prixTotal
    });
    
    return Math.round(prixTotal);
  }

  /**
   * Calcule le prix de base sans suppléments
   */
  getBasePrice(): number {
    if (!this.selectedChambreForReservation) {
      return 0;
    }
    
    const prixParNuit = this.selectedChambreForReservation.prixParNuit || 0;
    const nombreNuits = this.calculateNights();
    
    return prixParNuit * nombreNuits;
  }

  /**
   * Retourne les détails des suppléments appliqués
   */
  getSupplementDetails(): { description: string; amount: number }[] {
    const supplements: { description: string; amount: number }[] = [];
    
    if (!this.selectedChambreForReservation) {
      return supplements;
    }
    
    const nombreAdultes = this.reservationForm.value.nombreAdultes || 2;
    const nombreEnfants = this.reservationForm.value.nombreEnfants || 0;
    const prixBase = this.getBasePrice();
    
    // Supplément pour plus de 2 adultes
    if (nombreAdultes > 2) {
      const supplementAdultes = Math.round(prixBase * 0.20);
      supplements.push({
        description: `Supplément pour ${nombreAdultes} adultes (+20%)`,
        amount: supplementAdultes
      });
    }
    
    // Supplément pour plus d'un enfant
    if (nombreEnfants > 1) {
      const supplementEnfants = Math.round(prixBase * 0.30);
      supplements.push({
        description: `Supplément pour ${nombreEnfants} enfants (+30%)`,
        amount: supplementEnfants
      });
    }
    
    return supplements;
  }

  calculateTotal(): number {
    if (!this.selectedChambreForReservation) {
      return 0;
    }
    
    const prixReservation = this.selectedChambreForReservation.prixReservation || 0;
    const sousTotal = this.calculateSubtotal();
    const servicesTotal = this.calculateServicesTotal();
    
    const total = prixReservation + sousTotal + servicesTotal;
    console.log('Calcul du total général:', {
      prixReservation,
      sousTotal,
      servicesTotal,
      total
    });
    
    return total;
  }

  submitReservation(): void {
    if (this.reservationForm.valid && this.selectedChambreForReservation) {
      const dateArrivee = new Date(this.reservationForm.value.dateArrivee);
      const dateDepart = new Date(this.reservationForm.value.dateDepart);
      const today = new Date();
      const maxDate = new Date(today);
      maxDate.setDate(today.getDate() + 7);
      
      // Vérifier que la date d'arrivée n'est pas dans le passé
      today.setHours(0, 0, 0, 0);
      if (dateArrivee < today) {
        Swal.fire({
          icon: 'error',
          title: 'Date d\'arrivée invalide',
          text: 'La date d\'arrivée ne peut pas être dans le passé.',
          confirmButtonText: 'OK'
        });
        return;
      }

      // Vérifier la contrainte de date d'arrivée (max 7 jours)
      if (dateArrivee > maxDate) {
        Swal.fire({
          icon: 'error',
          title: 'Date d\'arrivée invalide',
          text: 'La réservation ne peut pas être effectuée plus de 7 jours à l\'avance.',
          confirmButtonText: 'OK'
        });
        return;
      }

      // Vérifier que la date de départ est après la date d'arrivée
      if (dateDepart <= dateArrivee) {
        Swal.fire({
          icon: 'error',
          title: 'Dates invalides',
          text: 'La date de départ doit être postérieure à la date d\'arrivée.',
          confirmButtonText: 'OK'
        });
        return;
      }

      console.log('✅ Validation des dates réussie, vérification des conflits...');
      // Vérifier les conflits avec les réservations existantes AVANT d'autoriser la réservation
      this.validateReservationBeforeSubmission(this.selectedChambreForReservation.trackingId, dateArrivee, dateDepart);
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.reservationForm.controls).forEach(key => {
        this.reservationForm.controls[key].markAsTouched();
      });
      
      Swal.fire({
        title: 'Formulaire incomplet',
        text: 'Veuillez remplir tous les champs obligatoires.',
        icon: 'warning',
        confirmButtonText: 'OK'
      });
    }
  }

  // Procéder avec l'ouverture du modal de paiement après vérification des conflits
  private proceedWithReservation(): void {
    console.log('✅ Aucun conflit détecté - Ouverture du modal de paiement');
    // Ouvrir le modal de paiement pour finaliser la réservation
    this.openPaymentModal();
  }

  // Méthodes pour le modal de paiement
  openPaymentModal(): void {
    console.log('💳 Ouverture du modal de paiement');
    this.isPaymentModalOpen = true;
    // Réinitialiser les formulaires de paiement
    this.paymentForm.reset();
    this.mobileMoneyForm.reset();
  }

  closePaymentModal(): void {
    this.isPaymentModalOpen = false;
  }

  // Confirmer la réservation avec paiement en espèces
  confirmReservationWithCash(): void {
    // Pour le paiement en espèces, on traite seulement le prix de réservation
    this.processReservation('especes', {
      amountPaidOnline: this.selectedChambreForReservation?.prixReservation || 0,
      amountToPayOnArrival: this.calculateAmountToPayOnArrival()
    });
  }

  // Traiter le paiement par carte
  processCardPayment(): void {
    if (this.paymentForm.valid) {
      this.processReservation('carte', this.paymentForm.value);
    } else {
      Object.keys(this.paymentForm.controls).forEach(key => {
        this.paymentForm.controls[key].markAsTouched();
      });
    }
  }

  // Traiter le paiement Mobile Money
  processMobileMoneyPayment(): void {
    if (this.mobileMoneyForm.valid) {
      this.processReservation('mobile_money', this.mobileMoneyForm.value);
    } else {
      Object.keys(this.mobileMoneyForm.controls).forEach(key => {
        this.mobileMoneyForm.controls[key].markAsTouched();
      });
    }
  }

  // Confirmer le virement bancaire
  confirmBankTransfer(): void {
    this.processReservation('virement');
  }

  // Traiter la réservation avec le mode de paiement choisi
  private processReservation(paymentMethod: string, paymentData?: any): void {
    if (!this.reservationForm.valid || !this.selectedChambreForReservation) {
      return;
    }

    const reservationData: ReservationChambreRequest = {
      // Dates de séjour
      dateArrivee: new Date(this.reservationForm.value.dateArrivee),
      dateDepart: new Date(this.reservationForm.value.dateDepart),
      heureArrivee: this.reservationForm.value.heureArrivee,
      heureDepart: this.reservationForm.value.heureDepart,
      
      // Informations sur les invités
      nombreAdultes: this.reservationForm.value.nombreAdultes,
      nombreEnfants: this.reservationForm.value.nombreEnfants,
      
      // Informations du client
      nomComplet: this.reservationForm.value.nomComplet,
      email: this.reservationForm.value.email,
      telephone: this.reservationForm.value.telephone,
      
      // Informations de réservation
      chambreId: this.selectedChambreForReservation.trackingId,
      utilisateurTrackingId: this.oUtilisateur.trackingId || '',
      moyenPaiement: paymentMethod,
      commentaires: this.reservationForm.value.commentaires,
      
      // Services sélectionnés
      services: this.selectedServices.map(service => ({
        serviceTrackingId: service.trackingId,
        nom: service.nom,
        prix: service.prix,
        nombreJours: service.nombreJours,
        total: service.prix * service.nombreJours
      })),
      
      // Calculs
      total: this.calculateTotal(),
      nombreNuits: this.calculateNights(),
      
      // Montants pour paiement en espèces
      montantPayeEnLigne: paymentData?.amountPaidOnline,
      montantAPayerALArrivee: paymentData?.amountToPayOnArrival,
      
      // Statut de la réservation
      statut: 'EN_ATTENTE'
    };

    console.log('Données de réservation avec paiement et services :', reservationData);

    // Appel API: création de la réservation
    Swal.fire({
      title: 'Traitement en cours...',
      text: 'Veuillez patienter pendant le traitement de votre paiement.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.reservationChambreService.createReservation(reservationData).subscribe({
      next: (createdReservation) => {
        // Envoyer une notification au gérant
        this.envoyerNotificationGerantReservation(createdReservation, reservationData);
        
        // Préparer les appels pour enregistrer les services sélectionnés
        const reservationTrackingId = createdReservation.trackingId;
        const serviceRequests: ServiceReservationChambreRequest[] = this.selectedServices.map(s => ({
          serviceTrackingId: s.trackingId,
          nom: s.nom,
          prix: s.prix,
          nombreJours: s.nombreJours,
          total: s.prix * s.nombreJours,
          reservationChambreTrackingId: reservationTrackingId
        }));

        if (serviceRequests.length === 0) {
          Swal.fire({
            title: 'Paiement réussi !',
            html: `
              <div style="text-align: left;">
                <p><strong>✅ Votre réservation a été confirmée</strong></p>
                <p>Chambre: ${this.selectedChambreForReservation.numero}</p>
                <p>Du: ${this.formatDate(reservationData.dateArrivee.toISOString().split('T')[0])} au ${this.formatDate(reservationData.dateDepart.toISOString().split('T')[0])}</p>
                <p class="text-info">
                  <i class="fas fa-bell me-1"></i>
                  Le gérant de l'hôtel a été notifié de votre réservation.
                </p>
              </div>
            `,
            icon: 'success',
            confirmButtonText: 'OK'
          }).then(() => {
            this.closePaymentModal();
            this.closeReservationModal();
          });
          return;
        }

        // Enregistrer tous les services en parallèle
        forkJoin(serviceRequests.map(req => this.serviceReservationChambreService.create(req))).subscribe({
          next: () => {
            Swal.fire({
              title: 'Paiement réussi !',
              html: `
                <div style="text-align: left;">
                  <p><strong>✅ Votre réservation a été confirmée avec services</strong></p>
                  <p>Chambre: ${this.selectedChambreForReservation.numero}</p>
                  <p>Du: ${this.formatDate(reservationData.dateArrivee.toISOString().split('T')[0])} au ${this.formatDate(reservationData.dateDepart.toISOString().split('T')[0])}</p>
                  <p>Services inclus: ${this.selectedServices.length}</p>
                  <p class="text-info">
                    <i class="fas fa-bell me-1"></i>
                    Le gérant de l'hôtel a été notifié de votre réservation.
                  </p>
                </div>
              `,
              icon: 'success',
              confirmButtonText: 'OK'
            }).then(() => {
              this.closePaymentModal();
              this.closeReservationModal();
            });
          },
          error: (error) => {
            console.error('Erreur lors de l\'enregistrement des services de réservation :', error);
            Swal.fire({
              title: 'Réservation partielle',
              text: 'La réservation a été créée, mais l\'enregistrement des services a échoué. Contactez le support.',
              icon: 'warning',
              confirmButtonText: 'OK'
            }).then(() => {
              this.closePaymentModal();
              this.closeReservationModal();
            });
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors de la création de la réservation :', error);
        Swal.fire({
          title: 'Erreur',
          text: 'Une erreur est survenue lors du traitement de votre réservation. Veuillez réessayer.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  // Générer une référence de réservation
  generateReservationRef(): string {
    return Math.random().toString(36).substr(2, 9).toUpperCase();
  }

  /**
   * Envoie une notification au gérant de l'hôtel lors d'une réservation de chambre
   */
  private envoyerNotificationGerantReservation(reservation: ReservationChambreResponse, reservationData: ReservationChambreRequest): void {
    if (!this.hotel?.gerantTrackingId) {
      console.warn('Aucun gérantTrackingId trouvé pour cet hôtel');
      return;
    }

    const notificationRequest: NotificationRequest = {
      titre: 'Nouvelle réservation de chambre 🏨',
      message: `Nouvelle réservation de chambre ${this.selectedChambreForReservation?.numero} du ${this.formatDateWithWeekday(reservationData.dateArrivee)} au ${this.formatDateWithWeekday(reservationData.dateDepart)}. Client: ${reservationData.nomComplet} (${reservationData.telephone}). ${reservationData.nombreAdultes} adulte(s), ${reservationData.nombreEnfants} enfant(s).`,
      utilisateur: this.hotel.gerantTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU GÉRANT (RÉSERVATION CHAMBRE) ===');
    console.log('Gérant:', this.hotel.gerantTrackingId);
    console.log('Hôtel:', this.hotel.nom);
    console.log('Réservation:', reservation.trackingId);
    console.log('Chambre:', this.selectedChambreForReservation?.numero);
    console.log('Client:', reservationData.nomComplet);
    console.log('Dates:', this.formatDateWithWeekday(reservationData.dateArrivee), 'au', this.formatDateWithWeekday(reservationData.dateDepart));
    console.log('Invités:', reservationData.nombreAdultes, 'adulte(s),', reservationData.nombreEnfants, 'enfant(s)');
    console.log('========================================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification de réservation de chambre envoyée au gérant:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification de réservation au gérant:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }

  /**
   * Formate une date pour l'affichage avec jour de la semaine
   */
  private formatDateWithWeekday(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

}
