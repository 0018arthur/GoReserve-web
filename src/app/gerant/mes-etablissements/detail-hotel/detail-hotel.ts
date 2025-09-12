import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EtablissementResponse } from '../../../models/EtablissementResponse';
import { EtablissementService } from '../../../services/etablissement/etablissement';
import { HotelServiceService } from '../../../services/hotel-service/hotel-service.service';
import { HotelService, HotelServiceRequest } from '../../../models/HotelService';
import { HotelEquipmentService } from '../../../services/hotel-equipment/hotel-equipment.service';
import { HotelEquipment, HotelEquipmentRequest } from '../../../models/HotelEquipment';
import { HotelPolicyService } from '../../../services/hotel-policy/hotel-policy.service';
import { HotelPolicy, HotelPolicyRequest } from '../../../models/HotelPolicy';
import { environment } from '../../../../environments/environment.development';

@Component({
  selector: 'app-detail-hotel',
  standalone: false,
  templateUrl: './detail-hotel.html',
  styleUrl: './detail-hotel.css'
})
export class DetailHotel implements OnInit {
  hotel: EtablissementResponse | null = null;
  hotelImages: string[] = [];
  hotelServices: any[] = [];
  hotelEquipments: any[] = [];
  hotelPolicies: any[] = [];
  hotelChambres: any[] = [];
  isLoading: boolean = true;
  error: string = '';
  protected apiUrl = environment.apiUrl;
  protected baseUrl = environment.baseUrl;

  // Formulaire pour l'ajout de service
  serviceForm: FormGroup;
  isAddingService: boolean = false;

  // Formulaire pour l'ajout d'équipement
  equipmentForm: FormGroup;
  isAddingEquipment: boolean = false;

  // Formulaire pour l'ajout de politique
  policyForm: FormGroup;
  isAddingPolicy: boolean = false;

  // Formulaire pour l'ajout de chambre
  chambreForm: FormGroup;
  isAddingChambre: boolean = false;
  selectedChambreImages: any[] = [];
  chambreEquipments: any[] = [];
  chambreServices: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private etablissementService: EtablissementService,
    private hotelServiceService: HotelServiceService,
    private hotelEquipmentService: HotelEquipmentService,
    private hotelPolicyService: HotelPolicyService,
    private fb: FormBuilder
  ) {
    this.serviceForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      description: [''],
      price: [0, [Validators.min(0)]],
      duration: [''],
      availability: ['24h', Validators.required],
      status: ['active', Validators.required],
      requiresReservation: [false]
    });

    this.equipmentForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      description: [''],
      quantity: [1, [Validators.required, Validators.min(1)]],
      condition: ['good', Validators.required],
      location: [''],
      brand: [''],
      model: [''],
      purchaseDate: [''],
      warrantyExpiry: [''],
      status: ['active', Validators.required]
    });

    this.policyForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
      content: ['', Validators.required],
      priority: ['medium', Validators.required],
      applicableTo: ['all_guests', Validators.required],
      effectiveDate: [''],
      expiryDate: [''],
      isActive: [true],
      isMandatory: [false]
    });

    this.chambreForm = this.fb.group({
      numero: ['', [Validators.required, Validators.min(1)]],
      type: ['', Validators.required],
      prixParNuit: ['', [Validators.required, Validators.min(0)]],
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
        this.loadHotelPolicies(hotel.trackingId);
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
    // Pour la démonstration, utiliser les données de démonstration
    this.hotelServices = this.getDemoServices();
    
    // En production, décommenter ce code :
    /*
    this.hotelServiceService.getHotelServices(hotelId).subscribe({
      next: (services) => {
        this.hotelServices = services;
        console.log('Services de l\'hôtel chargés :', services);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des services :', error);
        // En cas d'erreur, initialiser avec des données de démonstration
        this.hotelServices = this.getDemoServices();
      }
    });
    */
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
    if (this.serviceForm.valid && this.hotel) {
      const serviceData = {
        ...this.serviceForm.value,
        hotelId: this.hotel.trackingId
      };

      // Pour la démonstration, ajouter le service localement
      const newService = {
        id: Date.now(),
        ...serviceData
      };
      this.hotelServices.push(newService);
      this.serviceForm.reset();
      this.isAddingService = false;
      console.log('Service ajouté avec succès :', newService);

      // En production, décommenter ce code :
      /*
      this.hotelServiceService.createService(serviceData).subscribe({
        next: (newService) => {
          this.hotelServices.push(newService);
          this.serviceForm.reset();
          this.isAddingService = false;
          console.log('Service ajouté avec succès :', newService);
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout du service :', error);
        }
      });
      */
    }
  }

  // Supprimer un service
  deleteService(serviceId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) {
      // Pour la démonstration, supprimer localement
      this.hotelServices = this.hotelServices.filter(s => s.id !== serviceId);
      console.log('Service supprimé avec succès');

      // En production, décommenter ce code :
      /*
      this.hotelServiceService.deleteService(serviceId).subscribe({
        next: () => {
          this.hotelServices = this.hotelServices.filter(s => s.id !== serviceId);
          console.log('Service supprimé avec succès');
        },
        error: (error) => {
          console.error('Erreur lors de la suppression du service :', error);
        }
      });
      */
    }
  }

  // Modifier le statut d'un service
  toggleServiceStatus(service: any): void {
    const newStatus = service.status === 'active' ? 'inactive' : 'active';
    
    // Pour la démonstration, mettre à jour localement
    service.status = newStatus;
    console.log('Statut du service mis à jour :', service);

    // En production, décommenter ce code :
    /*
    this.hotelServiceService.updateServiceStatus(service.id!, newStatus).subscribe({
      next: (updatedService) => {
        const index = this.hotelServices.findIndex(s => s.id === service.id);
        if (index !== -1) {
          this.hotelServices[index] = updatedService;
        }
        console.log('Statut du service mis à jour :', updatedService);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
      }
    });
    */
  }

  // Annuler l'ajout de service
  cancelAddService(): void {
    this.serviceForm.reset();
    this.isAddingService = false;
  }

  // Obtenir l'icône selon la catégorie
  getServiceIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'wellness': 'fas fa-spa',
      'restaurant': 'fas fa-utensils',
      'transport': 'fas fa-car',
      'business': 'fas fa-briefcase',
      'recreation': 'fas fa-gamepad',
      'concierge': 'fas fa-concierge-bell',
      'other': 'fas fa-cog'
    };
    return icons[category] || 'fas fa-cog';
  }

  // Obtenir le nom de la catégorie en français
  getCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'wellness': 'Bien-être & Spa',
      'restaurant': 'Restaurant & Bar',
      'transport': 'Transport',
      'business': 'Services d\'affaires',
      'recreation': 'Loisirs & Divertissement',
      'concierge': 'Conciergerie',
      'other': 'Autre'
    };
    return categories[category] || category;
  }

  // Méthodes pour la gestion des équipements
  loadHotelEquipments(hotelId: string): void {
    // Pour la démonstration, utiliser les données de démonstration
    this.hotelEquipments = this.getDemoEquipments();
    
    // En production, décommenter ce code :
    /*
    this.hotelEquipmentService.getHotelEquipments(hotelId).subscribe({
      next: (equipments) => {
        this.hotelEquipments = equipments;
        console.log('Équipements de l\'hôtel chargés :', equipments);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des équipements :', error);
        this.hotelEquipments = this.getDemoEquipments();
      }
    });
    */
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
      const equipmentData = {
        ...this.equipmentForm.value,
        hotelId: this.hotel.trackingId
      };

      // Pour la démonstration, ajouter l'équipement localement
      const newEquipment = {
        id: Date.now(),
        ...equipmentData
      };
      this.hotelEquipments.push(newEquipment);
      this.equipmentForm.reset();
      this.isAddingEquipment = false;
      console.log('Équipement ajouté avec succès :', newEquipment);

      // En production, décommenter ce code :
      /*
      this.hotelEquipmentService.createEquipment(equipmentData).subscribe({
        next: (newEquipment) => {
          this.hotelEquipments.push(newEquipment);
          this.equipmentForm.reset();
          this.isAddingEquipment = false;
          console.log('Équipement ajouté avec succès :', newEquipment);
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout de l\'équipement :', error);
        }
      });
      */
    }
  }

  // Supprimer un équipement
  deleteEquipment(equipmentId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) {
      // Pour la démonstration, supprimer localement
      this.hotelEquipments = this.hotelEquipments.filter(e => e.id !== equipmentId);
      console.log('Équipement supprimé avec succès');

      // En production, décommenter ce code :
      /*
      this.hotelEquipmentService.deleteEquipment(equipmentId).subscribe({
        next: () => {
          this.hotelEquipments = this.hotelEquipments.filter(e => e.id !== equipmentId);
          console.log('Équipement supprimé avec succès');
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de l\'équipement :', error);
        }
      });
      */
    }
  }

  // Modifier le statut d'un équipement
  toggleEquipmentStatus(equipment: any): void {
    const newStatus = equipment.status === 'active' ? 'inactive' : 'active';
    
    // Pour la démonstration, mettre à jour localement
    equipment.status = newStatus;
    console.log('Statut de l\'équipement mis à jour :', equipment);

    // En production, décommenter ce code :
    /*
    this.hotelEquipmentService.updateEquipmentStatus(equipment.id!, newStatus).subscribe({
      next: (updatedEquipment) => {
        const index = this.hotelEquipments.findIndex(e => e.id === equipment.id);
        if (index !== -1) {
          this.hotelEquipments[index] = updatedEquipment;
        }
        console.log('Statut de l\'équipement mis à jour :', updatedEquipment);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
      }
    });
    */
  }

  // Marquer un équipement pour maintenance
  markForMaintenance(equipment: any): void {
    equipment.status = 'maintenance';
    equipment.condition = 'maintenance';
    console.log('Équipement marqué pour maintenance :', equipment);
  }

  // Annuler l'ajout d'équipement
  cancelAddEquipment(): void {
    this.equipmentForm.reset();
    this.isAddingEquipment = false;
  }

  // Obtenir l'icône selon la catégorie d'équipement
  getEquipmentIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'room': 'fas fa-bed',
      'common': 'fas fa-building',
      'recreation': 'fas fa-swimming-pool',
      'business': 'fas fa-briefcase',
      'safety': 'fas fa-shield-alt',
      'kitchen': 'fas fa-utensils',
      'bathroom': 'fas fa-bath',
      'other': 'fas fa-cog'
    };
    return icons[category] || 'fas fa-cog';
  }

  // Obtenir le nom de la catégorie d'équipement en français
  getEquipmentCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'room': 'Équipements de chambre',
      'common': 'Espaces communs',
      'recreation': 'Loisirs & Divertissement',
      'business': 'Services d\'affaires',
      'safety': 'Sécurité & Sécurité',
      'kitchen': 'Cuisine & Restauration',
      'bathroom': 'Salle de bain',
      'other': 'Autre'
    };
    return categories[category] || category;
  }

  // Méthodes pour la gestion des politiques
  loadHotelPolicies(hotelId: string): void {
    // Pour la démonstration, utiliser les données de démonstration
    this.hotelPolicies = this.getDemoPolicies();
    
    // En production, décommenter ce code :
    /*
    this.hotelPolicyService.getHotelPolicies(hotelId).subscribe({
      next: (policies) => {
        this.hotelPolicies = policies;
        console.log('Politiques de l\'hôtel chargées :', policies);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des politiques :', error);
        this.hotelPolicies = this.getDemoPolicies();
      }
    });
    */
  }

  // Données de démonstration pour les politiques
  getDemoPolicies(): any[] {
    return [
      {
        id: 1,
        title: 'Politique d\'annulation',
        category: 'cancellation',
        description: 'Conditions d\'annulation et de remboursement des réservations',
        content: 'Les annulations sont acceptées jusqu\'à 24h avant la date d\'arrivée sans frais. Les annulations effectuées moins de 24h avant l\'arrivée seront facturées à 100% du montant de la réservation. Les remboursements seront traités dans les 5-7 jours ouvrables.',
        priority: 'high',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        expiryDate: '2024-12-31',
        isActive: true,
        isMandatory: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 2,
        title: 'Heures de Check-in et Check-out',
        category: 'checkin_checkout',
        description: 'Horaires d\'arrivée et de départ des clients',
        content: 'Check-in : 15h00 - 23h00. Check-out : 07h00 - 11h00. Les arrivées après 23h00 doivent être prévenues à l\'avance. Un service de bagagerie est disponible pour les départs tardifs.',
        priority: 'medium',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 3,
        title: 'Politique de paiement',
        category: 'payment',
        description: 'Modalités de paiement acceptées et conditions',
        content: 'Nous acceptons les cartes de crédit Visa, Mastercard, American Express et les paiements en espèces. Un dépôt de garantie peut être demandé à l\'arrivée. Les paiements par carte sont sécurisés.',
        priority: 'high',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 4,
        title: 'Politique de non-fumeur',
        category: 'smoking',
        description: 'Interdiction de fumer dans l\'établissement',
        content: 'L\'hôtel est entièrement non-fumeur. Il est strictement interdit de fumer dans les chambres, les couloirs et les espaces communs. Des amendes de 150€ peuvent être appliquées en cas de non-respect.',
        priority: 'critical',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 5,
        title: 'Politique des animaux',
        category: 'pet_policy',
        description: 'Conditions d\'accueil des animaux de compagnie',
        content: 'Les animaux de compagnie sont acceptés sur demande préalable. Frais supplémentaires de 25€/nuit. Les animaux doivent être tenus en laisse dans les espaces communs et ne pas être laissés seuls dans les chambres.',
        priority: 'medium',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: false,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 6,
        title: 'Comportement des invités',
        category: 'guest_behavior',
        description: 'Règles de conduite et de respect dans l\'hôtel',
        content: 'Nous demandons à tous nos invités de respecter les autres clients et le personnel. Le bruit excessif est interdit après 22h00. Les fêtes dans les chambres ne sont pas autorisées.',
        priority: 'medium',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 7,
        title: 'Restrictions d\'âge',
        category: 'age_restriction',
        description: 'Conditions d\'âge pour les réservations',
        content: 'Les invités doivent être âgés d\'au moins 18 ans pour effectuer une réservation. Les mineurs doivent être accompagnés d\'un adulte responsable. Une pièce d\'identité peut être demandée.',
        priority: 'high',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        hotelId: this.hotel?.trackingId || '0'
      },
      {
        id: 8,
        title: 'Politique de groupe',
        category: 'other',
        description: 'Conditions spéciales pour les réservations de groupe',
        content: 'Pour les réservations de 10 chambres ou plus, des conditions spéciales s\'appliquent. Un acompte de 30% est requis à la réservation. Annulation possible jusqu\'à 30 jours avant l\'arrivée.',
        priority: 'medium',
        applicableTo: 'group_bookings',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: false,
        hotelId: this.hotel?.trackingId || '0'
      }
    ];
  }

  // Ajouter une nouvelle politique
  addPolicy(): void {
    if (this.policyForm.valid && this.hotel) {
      const policyData = {
        ...this.policyForm.value,
        hotelId: this.hotel.trackingId
      };

      // Pour la démonstration, ajouter la politique localement
      const newPolicy = {
        id: Date.now(),
        ...policyData
      };
      this.hotelPolicies.push(newPolicy);
      this.policyForm.reset();
      this.isAddingPolicy = false;
      console.log('Politique ajoutée avec succès :', newPolicy);

      // En production, décommenter ce code :
      /*
      this.hotelPolicyService.createPolicy(policyData).subscribe({
        next: (newPolicy) => {
          this.hotelPolicies.push(newPolicy);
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
  deletePolicy(policyId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette politique ?')) {
      // Pour la démonstration, supprimer localement
      this.hotelPolicies = this.hotelPolicies.filter(p => p.id !== policyId);
      console.log('Politique supprimée avec succès');

      // En production, décommenter ce code :
      /*
      this.hotelPolicyService.deletePolicy(policyId).subscribe({
        next: () => {
          this.hotelPolicies = this.hotelPolicies.filter(p => p.id !== policyId);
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
        const index = this.hotelPolicies.findIndex(p => p.id === policy.id);
        if (index !== -1) {
          this.hotelPolicies[index] = updatedPolicy;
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
    this.policyForm.reset();
    this.isAddingPolicy = false;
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

  // Obtenir le nom de l'applicabilité en français
  getApplicableToName(applicableTo: string): string {
    const applicable: { [key: string]: string } = {
      'all_guests': 'Tous les invités',
      'domestic_guests': 'Invités nationaux',
      'international_guests': 'Invités internationaux',
      'group_bookings': 'Réservations de groupe',
      'corporate_bookings': 'Réservations d\'entreprise'
    };
    return applicable[applicableTo] || applicableTo;
  }

  // Méthodes pour la gestion des chambres
  initializeChambreData(): void {
    // Initialisation simple pour correspondre au formulaire de menu
    this.chambreEquipments = [];
    this.chambreServices = [];
  }

  loadHotelChambres(hotelId: string): void {
    // Pour la démonstration, utiliser les données de démonstration
    this.hotelChambres = this.getDemoChambres();
    
    // En production, décommenter ce code :
    /*
    this.chambreService.getChambres(hotelId).subscribe({
      next: (chambres) => {
        this.hotelChambres = chambres;
        console.log('Chambres de l\'hôtel chargées :', chambres);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des chambres :', error);
        this.hotelChambres = this.getDemoChambres();
      }
    });
    */
  }

  // Données de démonstration pour les chambres
  getDemoChambres(): any[] {
    return [
      {
        trackingId: 'chambre-001',
        numero: 101,
        type: 'standard',
        prixParNuit: 45000,
        etat: 'disponible',
        description: 'Chambre confortable avec vue sur le jardin',
        capacite: 2,
        surface: 25,
        etage: 1,
        vue: 'jardin',
        images: ['assets/images/category/hotel/4by3/01.jpg'],
        equipements: ['wifi', 'tv', 'climatisation', 'coffre_fort'],
        services: ['nettoyage', 'reception_24h', 'parking'],
        nomEtablissement: this.hotel?.nom || 'Hôtel Demo',
        localisationEtablissement: this.hotel?.localisation || 'Dakar'
      },
      {
        trackingId: 'chambre-002',
        numero: 102,
        type: 'deluxe',
        prixParNuit: 65000,
        etat: 'occupee',
        description: 'Chambre de luxe avec balcon et vue sur mer',
        capacite: 2,
        surface: 35,
        etage: 2,
        vue: 'mer',
        images: ['assets/images/category/hotel/4by3/02.jpg'],
        equipements: ['wifi', 'tv', 'climatisation', 'minibar', 'balcon', 'coffre_fort'],
        services: ['room_service', 'nettoyage', 'reception_24h', 'parking', 'piscine'],
        nomEtablissement: this.hotel?.nom || 'Hôtel Demo',
        localisationEtablissement: this.hotel?.localisation || 'Dakar'
      },
      {
        trackingId: 'chambre-003',
        numero: 201,
        type: 'suite',
        prixParNuit: 95000,
        etat: 'reservee',
        description: 'Suite spacieuse avec salon séparé',
        capacite: 4,
        surface: 50,
        etage: 2,
        vue: 'mer',
        images: ['assets/images/category/hotel/4by3/03.jpg'],
        equipements: ['wifi', 'tv', 'climatisation', 'minibar', 'balcon', 'coffre_fort', 'bureau'],
        services: ['room_service', 'nettoyage', 'reception_24h', 'parking', 'piscine', 'spa', 'concierge'],
        nomEtablissement: this.hotel?.nom || 'Hôtel Demo',
        localisationEtablissement: this.hotel?.localisation || 'Dakar'
      },
      {
        trackingId: 'chambre-004',
        numero: 301,
        type: 'presidentielle',
        prixParNuit: 150000,
        etat: 'disponible',
        description: 'Suite présidentielle avec terrasse privée',
        capacite: 6,
        surface: 80,
        etage: 3,
        vue: 'mer',
        images: ['assets/images/category/hotel/4by3/04.jpg'],
        equipements: ['wifi', 'tv', 'climatisation', 'minibar', 'balcon', 'coffre_fort', 'bureau', 'jacuzzi'],
        services: ['room_service', 'nettoyage', 'reception_24h', 'parking', 'piscine', 'spa', 'concierge', 'navette'],
        nomEtablissement: this.hotel?.nom || 'Hôtel Demo',
        localisationEtablissement: this.hotel?.localisation || 'Dakar'
      },
      {
        trackingId: 'chambre-005',
        numero: 103,
        type: 'familiale',
        prixParNuit: 75000,
        etat: 'maintenance',
        description: 'Chambre familiale avec lits superposés',
        capacite: 4,
        surface: 40,
        etage: 1,
        vue: 'jardin',
        images: ['assets/images/category/hotel/4by3/05.jpg'],
        equipements: ['wifi', 'tv', 'climatisation', 'coffre_fort', 'armoire'],
        services: ['nettoyage', 'reception_24h', 'parking'],
        nomEtablissement: this.hotel?.nom || 'Hôtel Demo',
        localisationEtablissement: this.hotel?.localisation || 'Dakar'
      }
    ];
  }

  // Ajouter une nouvelle chambre
  addChambre(): void {
    if (this.chambreForm.valid && this.hotel && this.selectedChambreImages.length >= 2) {
      const chambreData = {
        ...this.chambreForm.value,
        etablissementTrackingId: this.hotel.trackingId,
        images: this.selectedChambreImages.map(img => img.name) // En production, uploader les images
      };

      // Pour la démonstration, ajouter la chambre localement
      const newChambre = {
        trackingId: 'chambre-' + Date.now(),
        ...chambreData,
        nomEtablissement: this.hotel.nom,
        localisationEtablissement: this.hotel.localisation
      };
      this.hotelChambres.push(newChambre);
      this.chambreForm.reset();
      this.selectedChambreImages = [];
      this.isAddingChambre = false;
      console.log('Chambre ajoutée avec succès :', newChambre);

      // En production, décommenter ce code :
      /*
      this.chambreService.createChambre(chambreData).subscribe({
        next: (newChambre) => {
          this.hotelChambres.push(newChambre);
          this.chambreForm.reset();
          this.selectedChambreImages = [];
          this.isAddingChambre = false;
          console.log('Chambre ajoutée avec succès :', newChambre);
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout de la chambre :', error);
        }
      });
      */
    }
  }

  // Supprimer une chambre
  deleteChambre(chambreId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette chambre ?')) {
      // Pour la démonstration, supprimer localement
      this.hotelChambres = this.hotelChambres.filter(c => c.trackingId !== chambreId);
      console.log('Chambre supprimée avec succès');

      // En production, décommenter ce code :
      /*
      this.chambreService.deleteChambre(chambreId).subscribe({
        next: () => {
          this.hotelChambres = this.hotelChambres.filter(c => c.trackingId !== chambreId);
          console.log('Chambre supprimée avec succès');
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de la chambre :', error);
        }
      });
      */
    }
  }

  // Modifier le statut d'une chambre
  toggleChambreStatus(chambre: any): void {
    const newEtat = chambre.etat === 'disponible' ? 'hors_service' : 'disponible';
    
    // Pour la démonstration, mettre à jour localement
    chambre.etat = newEtat;
    console.log('Statut de la chambre mis à jour :', chambre);

    // En production, décommenter ce code :
    /*
    this.chambreService.updateChambreStatus(chambre.trackingId, newEtat).subscribe({
      next: (updatedChambre) => {
        const index = this.hotelChambres.findIndex(c => c.trackingId === chambre.trackingId);
        if (index !== -1) {
          this.hotelChambres[index] = updatedChambre;
        }
        console.log('Statut de la chambre mis à jour :', updatedChambre);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut :', error);
      }
    });
    */
  }

  // Annuler l'ajout de chambre
  cancelAddChambre(): void {
    this.chambreForm.reset();
    this.selectedChambreImages = [];
    this.isAddingChambre = false;
  }

  // Gestion des images de chambre
  onChambreImagesSelect(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.selectedChambreImages = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            this.selectedChambreImages.push({
              name: file.name,
              size: this.formatFileSize(file.size),
              preview: e.target.result,
              file: file
            });
          };
          reader.readAsDataURL(file);
        }
      }
    }
  }

  removeChambreImage(index: number): void {
    this.selectedChambreImages.splice(index, 1);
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

  // Nouvelles méthodes pour la gestion des cartes
  viewChambreDetails(chambre: any): void {
    console.log('Voir détails de la chambre :', chambre);
    // TODO: Implémenter la logique pour afficher les détails de la chambre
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
}
