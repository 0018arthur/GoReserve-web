import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EtablissementResponse } from '../../models/EtablissementResponse';
import { EtablissementService } from '../../services/etablissement/etablissement';
import { MenuService } from '../../services/menu/menu';
import { MenuRequest } from '../../models/MenuRequest';
import { AuthService } from '../../services/auth/auth';
import { HeuresTravailRequest } from '../../models/HeuresTravailRequest';
import { HeuresTravailResponse } from '../../models/HeuresTravailResponse';
import { HeuresTravailService } from '../../services/heures-travail/heures-travail';
import { RestaurantServiceRequest } from '../../models/RestaurantServiceRequest';
import { RestaurantServiceResponse } from '../../models/RestaurantServiceResponse';
import { RestaurantServiceService } from '../../services/restaurant-service/restaurant-service';
import { PolitiqueRestaurantRequest } from '../../models/PolitiqueRestaurantRequest';
import { PolitiqueRestaurantResponse } from '../../models/PolitiqueRestaurantResponse';
import { PolitiqueRestaurantService } from '../../services/politique-restaurant/politique-restaurant';
import { ReservationTableRequest } from '../../models/ReservationTableRequest';
import { ReservationTableService } from '../../services/reservationTable/reservation-table';
import { PanierService } from '../../services/panier/panier.service';
import { PanierItem } from '../../models/panierItem';
import { MenuResponse } from '../../models/MenuResponse';
import { NotificationService } from '../../services/notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';
import { environment } from '../../../environments/environment.development';
import Swal, { SweetAlertResult } from 'sweetalert2';

interface FilePreview {
  name: string;
  size: string;
  preview: string;
  file: File;
}

@Component({
  selector: 'app-detail-restaurant',
  standalone: false,
  templateUrl: './detail-restaurant.html',
  styleUrl: './detail-restaurant.css'
})
export class DetailRestaurant implements OnInit {
  restaurant: EtablissementResponse | null = null;
  restaurantImages: string[] = [];
  restaurantMenus: any[] = [];
  restaurantServices: RestaurantServiceResponse[] = [];
  restaurantEquipments: any[] = [];
  restaurantPolitiques: PolitiqueRestaurantResponse[] = [];
  isLoading: boolean = true;
  error: string = '';
  protected apiUrl = environment.apiUrl;
  protected baseUrl = environment.baseUrl;

  // Gestion des carousels de menus
  menuCurrentImages: { [key: string]: number } = {};

  // Formulaire pour l'ajout de menu
  menuForm: FormGroup;
  isAddingMenu: boolean = false;
  selectedMenuImages: FilePreview[] = [];
  menuImageFiles: File[] = [];
  isSubmittingMenu: boolean = false;

  // Formulaire pour l'ajout de service
  serviceForm: FormGroup;
  isAddingService: boolean = false;

  // Formulaire pour l'ajout d'équipement
  equipmentForm: FormGroup;
  isAddingEquipment: boolean = false;

  // Formulaire pour l'ajout de politique
  politiqueForm: FormGroup;
  isAddingPolitique: boolean = false;

  // Formulaire pour les heures de travail
  heuresTravailForm: FormGroup;
  isAddingHeuresTravail: boolean = false;
  heuresTravail: HeuresTravailResponse[] = [];

  // Modal de réservation de service
  selectedServiceForReservation: RestaurantServiceResponse | null = null;
  isReservationModalOpen: boolean = false;
  isSubmittingReservation: boolean = false;
  reservationForm: FormGroup;

  // Modal de réservation de table
  isTableReservationModalOpen: boolean = false;
  isSubmittingTableReservation: boolean = false;
  tableReservationForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private etablissementService: EtablissementService,
    private menuService: MenuService,
    private authService: AuthService,
    private heuresTravailService: HeuresTravailService,
    private restaurantServiceService: RestaurantServiceService,
    private politiqueRestaurantService: PolitiqueRestaurantService,
    private reservationTableService: ReservationTableService,
    private panierService: PanierService,
    private notificationService: NotificationService,
    private fb: FormBuilder
  ) {
    this.menuForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      categorie: ['', Validators.required],
      description: ['', Validators.required],
      prix: [0, [Validators.required, Validators.min(0)]],
      tempsPreparation: ['', Validators.required],
      etat: ['DISPONIBLE', Validators.required],
      statut: ['ACTIF', Validators.required],
      special: [false]
    });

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

    this.heuresTravailForm = this.fb.group({
      jourSemaine: ['', Validators.required],
      heureOuverture: [''],
      heureFermeture: [''],
      estFerme: [false]
    });

    this.reservationForm = this.fb.group({
      dateReservation: ['', Validators.required],
      heureReservation: ['', Validators.required],
      nombrePersonnes: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
      telephone: ['', [Validators.required, Validators.pattern(/^[\+]?[0-9\s\-\(\)]{8,}$/)]],
      commentaires: ['']
    });

    this.tableReservationForm = this.fb.group({
      dateReservation: ['', Validators.required],
      heureReservation: ['', Validators.required],
      nombrePersonnes: [2, [Validators.required, Validators.min(1), Validators.max(12)]],
      nomClient: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern(/^[\+]?[0-9\s\-\(\)]{8,}$/)]],
    });
  }

  ngOnInit(): void {
    this.loadRestaurantDetails();
    this.checkAuthenticationStatus();
  }

  checkAuthenticationStatus(): void {
    const token = localStorage.getItem('userToken');
    const userRole = this.authService.getUserRole();
    console.log('Token présent:', !!token);
    console.log('Rôle utilisateur:', userRole);
  }

  loadRestaurantDetails(): void {
    const trackingId = this.route.snapshot.paramMap.get('trackingId');
    
    if (!trackingId) {
      this.error = 'ID du restaurant non trouvé';
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.etablissementService.getEtablissementById(trackingId).subscribe({
      next: (restaurant: EtablissementResponse) => {
        this.restaurant = restaurant;
        this.loadRestaurantImages(restaurant.trackingId);
        this.loadRestaurantMenus(restaurant.trackingId);
        this.loadRestaurantServices(restaurant.trackingId);
        this.loadRestaurantEquipments(restaurant.trackingId);
        this.loadRestaurantPolitiques(restaurant.trackingId);
        this.loadHeuresTravail(restaurant.trackingId);
        this.isLoading = false;
        console.log('Détails du restaurant chargés :', restaurant);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des détails du restaurant :', error);
        this.error = 'Erreur lors du chargement des détails du restaurant';
        this.isLoading = false;
      }
    });
  }

  loadRestaurantImages(trackingId: string): void {
    if (this.restaurant && this.restaurant.imagesEtablissement && this.restaurant.imagesEtablissement.length > 0) {
      this.restaurantImages = this.restaurant.imagesEtablissement.map(imageUrl => this.baseUrl + imageUrl);
    } else {
      this.restaurantImages = [
        'assets/images/category/restaurant/4by3/01.jpg',
        'assets/images/category/restaurant/4by3/02.jpg',
        'assets/images/category/restaurant/4by3/03.jpg',
        'assets/images/category/restaurant/4by3/04.jpg',
        'assets/images/category/restaurant/4by3/05.jpg',
        'assets/images/category/restaurant/4by3/06.jpg'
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
    event.target.src = 'assets/images/placeholder-image.jpg';
    console.warn('Erreur de chargement d\'image:', event.target.src);
  }

  openPdfInNewTab(pdfUrl: string): void {
    window.open(this.baseUrl + pdfUrl, '_blank');
  }

  onPdfLoad(event: any): void {
    console.log('PDF chargé avec succès:', event.target.src);
  }

  onPdfError(event: any): void {
    console.warn('Erreur de chargement du PDF:', event.target.src);
  }

  getFileName(url: string): string {
    const fileName = url.split('/').pop() || 'Document PDF';
    return fileName.length > 20 ? fileName.substring(0, 20) + '...' : fileName;
  }

  // Méthodes pour la gestion des services de restaurant
  loadRestaurantServices(restaurantId: string): void {
    this.restaurantServiceService.getRestaurantServicesByEtablissement(restaurantId).subscribe({
      next: (services) => {
        this.restaurantServices = services;
        console.log('Services chargés depuis l\'API :', services);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des services :', error);
      }
    });
  }


  addService(): void {
    if (this.serviceForm.valid && this.restaurant) {
      const userToken = localStorage.getItem('userToken');
      const userRole = localStorage.getItem('userRole');
      
      if (!userToken || userRole !== 'GERANT') {
        Swal.fire({
          title: 'Erreur d\'authentification',
          text: 'Vous devez être connecté en tant que gérant pour ajouter un service.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
        this.router.navigate(['/login']);
        return;
      }

      const serviceRequest: RestaurantServiceRequest = {
        nom: this.serviceForm.value.nom,
        description: this.serviceForm.value.description,
        typePrix: this.serviceForm.value.typePrix,
        disponibilite: this.serviceForm.value.disponibilite,
        statut: this.serviceForm.value.statut,
        reservationRequise: this.serviceForm.value.reservationRequise,
        etablissementTrackingId: this.restaurant.trackingId
      };

      this.restaurantServiceService.createRestaurantService(serviceRequest).subscribe({
        next: (service) => {
          console.log('Service créé avec succès :', service);
          this.restaurantServices.push(service);
      this.serviceForm.reset();
      this.isAddingService = false;
          
          Swal.fire({
            title: 'Succès !',
            text: 'Le service a été ajouté avec succès.',
            icon: 'success',
            confirmButtonText: 'OK'
          });
        },
        error: (error) => {
          console.error('Erreur lors de la création du service :', error);
          Swal.fire({
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'ajout du service.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
      });
    }
  }

  onTypePrixChange(): void {
    const typePrix = this.serviceForm.get('typePrix')?.value;
    const prixControl = this.serviceForm.get('prix');
    
    if (typePrix === 'GRATUIT') {
      prixControl?.setValue(0);
      prixControl?.disable();
    } else if (typePrix === 'PAYANT') {
      prixControl?.enable();
      if (prixControl?.value === 0) {
        prixControl?.setValue('');
      }
    }
  }

  deleteService(serviceId: string): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action supprimera définitivement le service.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.restaurantServiceService.deleteRestaurantService(serviceId).subscribe({
          next: () => {
            this.restaurantServices = this.restaurantServices.filter(s => s.trackingId !== serviceId);
            Swal.fire({
              title: 'Supprimé !',
              text: 'Le service a été supprimé avec succès.',
              icon: 'success',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de la suppression du service :', error);
            Swal.fire({
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la suppression du service.',
              icon: 'error',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  toggleServiceStatus(service: RestaurantServiceResponse): void {
    const newStatus = service.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    
    const serviceRequest: RestaurantServiceRequest = {
      nom: service.nom,
      description: service.description,
      typePrix: service.typePrix,
      disponibilite: service.disponibilite,
      statut: newStatus,
      reservationRequise: service.reservationRequise,
      etablissementTrackingId: service.etablissementTrackingId
    };

    this.restaurantServiceService.updateRestaurantService(service.trackingId, serviceRequest).subscribe({
      next: (updatedService) => {
        const index = this.restaurantServices.findIndex(s => s.trackingId === service.trackingId);
        if (index !== -1) {
          this.restaurantServices[index] = updatedService;
        }
        Swal.fire({
          title: 'Succès !',
          text: `Le service est maintenant ${newStatus === 'ACTIF' ? 'actif' : 'inactif'}.`,
          icon: 'success',
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du service :', error);
        Swal.fire({
          title: 'Erreur',
          text: 'Une erreur est survenue lors de la mise à jour du service.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  }

  cancelAddService(): void {
    this.serviceForm.reset();
    this.isAddingService = false;
  }

  // Méthodes pour la gestion des équipements de restaurant
  loadRestaurantEquipments(restaurantId: string): void {
    this.restaurantEquipments = this.getDemoEquipments();
  }

  getDemoEquipments(): any[] {
    return [
      {
        id: 1,
        name: 'Four Professionnel',
        category: 'kitchen',
        description: 'Four à convection pour cuisson professionnelle',
        quantity: 2,
        condition: 'excellent',
        location: 'Cuisine principale',
        brand: 'Rational',
        model: 'SelfCookingCenter',
        purchaseDate: '2022-03-15',
        warrantyExpiry: '2025-03-15',
        status: 'active',
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 2,
        name: 'Équipement de Bar',
        category: 'bar',
        description: 'Comptoir de bar avec réfrigérateur et système de glace',
        quantity: 1,
        condition: 'good',
        location: 'Bar principal',
        brand: 'True',
        model: 'T-49F',
        purchaseDate: '2022-06-10',
        warrantyExpiry: '2025-06-10',
        status: 'active',
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 3,
        name: 'Système de Son',
        category: 'audio',
        description: 'Système audio professionnel pour ambiance',
        quantity: 1,
        condition: 'good',
        location: 'Salle principale',
        brand: 'Bose',
        model: 'L1 Compact',
        purchaseDate: '2022-09-20',
        warrantyExpiry: '2025-09-20',
        status: 'active',
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 4,
        name: 'Tables et Chaises',
        category: 'furniture',
        description: 'Mobilier moderne pour 80 couverts',
        quantity: 20,
        condition: 'excellent',
        location: 'Salle de restaurant',
        brand: 'Design Within Reach',
        model: 'Modern Collection',
        purchaseDate: '2022-01-10',
        warrantyExpiry: '2027-01-10',
        status: 'active',
        restaurantId: this.restaurant?.trackingId || '0'
      }
    ];
  }

  addEquipment(): void {
    if (this.equipmentForm.valid && this.restaurant) {
      const equipmentData = {
        ...this.equipmentForm.value,
        restaurantId: this.restaurant.trackingId
      };

      const newEquipment = {
        id: Date.now(),
        ...equipmentData
      };
      this.restaurantEquipments.push(newEquipment);
      this.equipmentForm.reset();
      this.isAddingEquipment = false;
      console.log('Équipement ajouté avec succès :', newEquipment);
    }
  }

  deleteEquipment(equipmentId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) {
      this.restaurantEquipments = this.restaurantEquipments.filter(e => e.id !== equipmentId);
      console.log('Équipement supprimé avec succès');
    }
  }

  toggleEquipmentStatus(equipment: any): void {
    const newStatus = equipment.status === 'active' ? 'inactive' : 'active';
    equipment.status = newStatus;
    console.log('Statut de l\'équipement mis à jour :', equipment);
  }

  markForMaintenance(equipment: any): void {
    equipment.status = 'maintenance';
    equipment.condition = 'maintenance';
    console.log('Équipement marqué pour maintenance :', equipment);
  }

  cancelAddEquipment(): void {
    this.equipmentForm.reset();
    this.isAddingEquipment = false;
  }

  getEquipmentIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'kitchen': 'fas fa-utensils',
      'bar': 'fas fa-wine-glass-alt',
      'audio': 'fas fa-volume-up',
      'furniture': 'fas fa-chair',
      'other': 'fas fa-cog'
    };
    return icons[category] || 'fas fa-cog';
  }

  getEquipmentCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'kitchen': 'Cuisine',
      'bar': 'Bar',
      'audio': 'Audio',
      'furniture': 'Mobilier',
      'other': 'Autre'
    };
    return categories[category] || category;
  }

  // Méthodes pour la gestion des politiques de restaurant
  loadRestaurantPolitiques(restaurantId: string): void {
    this.politiqueRestaurantService.getPolitiqueRestaurantsByEtablissement(restaurantId).subscribe({
      next: (politiques) => {
        this.restaurantPolitiques = politiques;
        console.log('Politiques chargées depuis l\'API :', politiques);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des politiques :', error);
        // Utiliser des données de démonstration en cas d'erreur
        this.restaurantPolitiques = this.getDemoPolitiques();
        console.log('Utilisation des politiques de démonstration');
      }
    });
  }

  getDemoPolitiques(): PolitiqueRestaurantResponse[] {
    return [
      {
        trackingId: 'demo-policy-1',
        titre: 'Politique de réservation',
        categorie: 'reservation',
        description: 'Conditions de réservation et d\'annulation',
        contenu: 'Les réservations sont confirmées par téléphone ou email. Annulation gratuite jusqu\'à 24h avant.',
        priorite: 'MOYENNE',
        applicableA: 'tous_clients',
        dateEffet: '2024-01-01',
        dateExpiration: '',
        statut: 'ACTIF',
        etablissementTrackingId: this.restaurant?.trackingId || 'demo',
        nomEtablissement: this.restaurant?.nom || 'Restaurant Demo',
        localisationEtablissement: this.restaurant?.localisation || 'Localisation Demo'
      },
      {
        trackingId: 'demo-policy-2',
        titre: 'Code vestimentaire',
        categorie: 'code_vestimentaire',
        description: 'Règles vestimentaires pour les clients',
        contenu: 'Tenue correcte exigée. Pas de shorts ou tongs autorisés en soirée.',
        priorite: 'FAIBLE',
        applicableA: 'tous_clients',
        dateEffet: '2024-01-01',
        dateExpiration: '',
        statut: 'ACTIF',
        etablissementTrackingId: this.restaurant?.trackingId || 'demo',
        nomEtablissement: this.restaurant?.nom || 'Restaurant Demo',
        localisationEtablissement: this.restaurant?.localisation || 'Localisation Demo'
      },
      {
        trackingId: 'demo-policy-3',
        titre: 'Politique enfants',
        categorie: 'enfants',
        description: 'Règles spécifiques pour les enfants',
        contenu: 'Les enfants de moins de 12 ans bénéficient d\'un menu spécial. Chaise haute disponible.',
        priorite: 'MOYENNE',
        applicableA: 'tous_clients',
        dateEffet: '2024-01-01',
        dateExpiration: '',
        statut: 'ACTIF',
        etablissementTrackingId: this.restaurant?.trackingId || 'demo',
        nomEtablissement: this.restaurant?.nom || 'Restaurant Demo',
        localisationEtablissement: this.restaurant?.localisation || 'Localisation Demo'
      }
    ];
  }

  loadHeuresTravail(restaurantId: string): void {
    this.heuresTravailService.getHeuresTravailByEtablissement(restaurantId).subscribe({
      next: (heuresTravail) => {
        // Trier les heures de travail par jour de la semaine
        this.heuresTravail = this.sortHeuresTravailByDay(heuresTravail);
        console.log('Heures de travail chargées :', this.heuresTravail);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des heures de travail :', error);
        this.heuresTravail = [];
      }
    });
  }

  sortHeuresTravailByDay(heuresTravail: HeuresTravailResponse[]): HeuresTravailResponse[] {
    const dayOrder = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    
    return heuresTravail.sort((a, b) => {
      const indexA = dayOrder.indexOf(a.jourSemaine.toLowerCase());
      const indexB = dayOrder.indexOf(b.jourSemaine.toLowerCase());
      
      // Si le jour n'est pas trouvé dans l'ordre, le mettre à la fin
      const finalIndexA = indexA === -1 ? 999 : indexA;
      const finalIndexB = indexB === -1 ? 999 : indexB;
      
      return finalIndexA - finalIndexB;
    });
  }

  


  addPolitique(): void {
    if (this.politiqueForm.valid && this.restaurant) {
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

      const politiqueRequest: PolitiqueRestaurantRequest = {
        titre: this.politiqueForm.value.titre,
        categorie: this.politiqueForm.value.categorie,
        description: this.politiqueForm.value.description,
        contenu: this.politiqueForm.value.contenu,
        priorite: this.politiqueForm.value.priorite,
        applicableA: this.politiqueForm.value.applicableA,
        dateEffet: this.politiqueForm.value.dateEffet,
        dateExpiration: this.politiqueForm.value.dateExpiration,
        statut: this.politiqueForm.value.statut,
        etablissementTrackingId: this.restaurant.trackingId
      };

      this.politiqueRestaurantService.createPolitiqueRestaurant(politiqueRequest).subscribe({
        next: (politique) => {
          console.log('Politique créée avec succès :', politique);
          if (!this.restaurantPolitiques) {
            this.restaurantPolitiques = [];
          }
          this.restaurantPolitiques.push(politique);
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
    }).then((result) => {
      if (result.isConfirmed) {
        this.politiqueRestaurantService.deletePolitiqueRestaurant(politiqueId).subscribe({
          next: () => {
            if (!this.restaurantPolitiques) {
              this.restaurantPolitiques = [];
            }
            this.restaurantPolitiques = this.restaurantPolitiques.filter(p => p.trackingId !== politiqueId);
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

  togglePolitiqueStatus(politique: PolitiqueRestaurantResponse): void {
    const politiqueRequest: PolitiqueRestaurantRequest = {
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

    this.politiqueRestaurantService.updatePolitiqueRestaurant(politique.trackingId, politiqueRequest).subscribe({
      next: (updatedPolitique) => {
        if (!this.restaurantPolitiques) {
          this.restaurantPolitiques = [];
        }
        const index = this.restaurantPolitiques.findIndex(p => p.trackingId === politique.trackingId);
        if (index !== -1) {
          this.restaurantPolitiques[index] = updatedPolitique;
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

  getPolitiqueIcon(categorie: string): string {
    const icons: { [key: string]: string } = {
      'reservation': 'fas fa-calendar-check',
      'paiement': 'fas fa-credit-card',
      'code_vestimentaire': 'fas fa-tshirt',
      'enfants': 'fas fa-child',
      'autre': 'fas fa-file-contract'
    };
    return icons[categorie] || 'fas fa-file-contract';
  }

  getPolitiqueCategoryName(categorie: string): string {
    const categories: { [key: string]: string } = {
      'reservation': 'Réservation',
      'paiement': 'Paiement',
      'code_vestimentaire': 'Code vestimentaire',
      'enfants': 'Enfants',
      'autre': 'Autre'
    };
    return categories[categorie] || categorie;
  }

  getPrioriteName(priorite: string): string {
    const priorities: { [key: string]: string } = {
      'FAIBLE': 'Faible',
      'MOYENNE': 'Moyenne',
      'ELEVEE': 'Élevée',
      'CRITIQUE': 'Critique'
    };
    return priorities[priorite] || priorite;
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

  hasLicenceDocuments(): boolean {
    return !!(this.restaurant?.imagesLicenceExploitation && this.restaurant.imagesLicenceExploitation.length > 0);
  }

  // Méthodes pour le menu
  loadRestaurantMenus(trackingId: string): void {
    console.log('Chargement des menus pour le restaurant :', trackingId);
    
    this.menuService.getMenus().subscribe({
      next: (menus) => {
        // Filtrer les menus pour cet établissement spécifique
        this.restaurantMenus = menus;
        console.log('Menus du restaurant chargés :', this.restaurantMenus);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des menus :', error);
        
      }
    });
  }

 

  /**
   * Ajouter un nouveau menu avec gestion des images
   */
  addMenu(): void {
    if (this.menuForm.invalid) {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.menuForm.controls).forEach(key => {
        this.menuForm.controls[key].markAsTouched();
      });
      return;
    }

    if (!this.restaurant) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: 'Informations du restaurant non disponibles.',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (this.selectedMenuImages.length < 2) {
      Swal.fire({
        icon: 'warning',
        title: 'Images requises',
        text: 'Veuillez sélectionner au moins 2 images du menu.',
        confirmButtonText: 'OK'
      });
      return;
    }

    // Vérifier l'authentification
    const userToken = localStorage.getItem('userToken');
    const userRole = this.authService.getUserRole();
    
    if (!userToken || userRole !== 'GERANT') {
      Swal.fire({
        icon: 'error',
        title: 'Accès refusé',
        text: 'Vous devez être connecté en tant que gérant pour ajouter un menu.',
        confirmButtonText: 'OK'
      }).then(() => {
        this.router.navigate(['/login']);
      });
      return;
    }

    this.isSubmittingMenu = true;

    // Créer le menu
    const menuRequest: MenuRequest = {
        ...this.menuForm.value,
      etablissementTrackingId: this.restaurant.trackingId
    };

    this.menuService.createMenu(menuRequest).subscribe({
      next: (menu) => {
        console.log("Menu créé :", menu);
        
        if (menu && menu.trackingId) {
          // Upload des images du menu
          this.uploadMenuImages(menu.trackingId);
        } else {
          console.warn("Menu créé mais pas de trackingId retourné");
        }
      },
      error: (error) => {
        console.error("Erreur lors de la création du menu :", error);
        this.isSubmittingMenu = false;
        
        let errorMessage = 'Une erreur est survenue lors de la création du menu.';
        
        if (error.status === 403) {
          errorMessage = 'Accès refusé. Vérifiez vos permissions.';
        } else if (error.status === 400) {
          errorMessage = 'Données invalides. Vérifiez les informations saisies.';
        } else if (error.status === 500) {
          errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
        }
        
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: errorMessage,
          confirmButtonText: 'OK'
        });
      }
    });
  }

  /**
   * Upload des images du menu
   */
  private uploadMenuImages(menuTrackingId: string): void {
    if (this.menuImageFiles.length === 0) {
      this.showMenuSuccess();
      return;
    }

    const imagesFormData = new FormData();
    this.menuImageFiles.forEach(file => imagesFormData.append('files', file));
    
    this.menuService.uploadImageMenu(menuTrackingId, imagesFormData).subscribe({
      next: (imageUrls) => {
        console.log("Images du menu uploadées :", imageUrls);
        this.loadRestaurantMenus(this.restaurant?.trackingId || '');
        this.showMenuSuccess();
      },
      error: (error) => {
        console.error("Erreur lors de l'upload des images :", error);
        this.isSubmittingMenu = false;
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
   * Affiche le message de succès pour l'ajout de menu
   */
  showMenuSuccess(): void {
    this.isSubmittingMenu = false;
    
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
        title: 'Menu ajouté !',
        text: 'Votre menu a été ajouté avec succès.',
        confirmButtonText: 'OK'
      }).then((result: SweetAlertResult) => {
        if (result.isConfirmed) {
          // Réinitialiser le formulaire et recharger les menus
      this.menuForm.reset();
          this.selectedMenuImages = [];
          this.menuImageFiles = [];
      this.isAddingMenu = false;
          
          // Recharger les menus pour afficher le nouveau
          if (this.restaurant) {
            this.loadRestaurantMenus(this.restaurant.trackingId);
    }
        }
      });
    }, 2000);
  }

  cancelAddMenu(): void {
    this.menuForm.reset();
    this.selectedMenuImages = [];
    this.menuImageFiles = [];
    this.isAddingMenu = false;
    this.isSubmittingMenu = false;
  }

  /**
   * Gère la sélection des fichiers images pour les menus
   */
  onMenuImagesSelect(event: any): void {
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

    this.selectedMenuImages = [];
    this.menuImageFiles = [];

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
        this.selectedMenuImages.push({
          name: file.name,
          size: this.formatFileSize(file.size),
          preview: e.target.result,
          file: file
        });
        this.menuImageFiles.push(file);
      };
      reader.readAsDataURL(file);
    }
  }

  /**
   * Supprime une image de la sélection des menus
   */
  removeMenuImage(index: number): void {
    this.selectedMenuImages.splice(index, 1);
    this.menuImageFiles.splice(index, 1);
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }


  // Supprimer un menu
  deleteMenu(menuId: string): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action supprimera définitivement le menu.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.menuService.deleteMenu(menuId).subscribe({
          next: () => {
            // Supprimer de la liste locale
            this.restaurantMenus = this.restaurantMenus.filter(m => m.trackingId !== menuId);
            console.log('Menu supprimé avec succès');
            
            Swal.fire({
              icon: 'success',
              title: 'Supprimé !',
              text: 'Le menu a été supprimé avec succès.',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de la suppression du menu :', error);
            
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Une erreur est survenue lors de la suppression du menu.',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  // Modifier le statut d'un menu
  toggleMenuStatus(menu: any): void {
    const newStatut = menu.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    
    // Créer l'objet de mise à jour avec tous les champs nécessaires
    const menuUpdateRequest: MenuRequest = {
      nom: menu.nom,
      categorie: menu.categorie,
      prix: menu.prix,
      tempsPreparation: menu.tempsPreparation,
      description: menu.description,
      etat: menu.etat,
      statut: newStatut,
      special: menu.special,
      etablissementTrackingId: menu.etablissementTrackingId
    };

    this.menuService.updateMenu(menu.trackingId, menuUpdateRequest).subscribe({
      next: (updatedMenu) => {
        // Mettre à jour le menu dans la liste locale
        const index = this.restaurantMenus.findIndex(m => m.trackingId === menu.trackingId);
        if (index !== -1) {
          this.restaurantMenus[index] = updatedMenu;
        }
        console.log('Statut du menu mis à jour :', updatedMenu);
        
        Swal.fire({
          icon: 'success',
          title: 'Statut mis à jour',
          text: `Le menu ${menu.nom} est maintenant ${this.getMenuStatutName(newStatut)}.`,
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

  getMenuIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'entree': 'fas fa-leaf',
      'plat_principal': 'fas fa-drumstick-bite',
      'dessert': 'fas fa-ice-cream',
      'boisson': 'fas fa-glass',
      'autre': 'fas fa-utensils'
    };
    return icons[category] || 'fas fa-utensils';
  }

  getMenuCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'entree': 'Entrée',
      'plat_principal': 'Plat principal',
      'dessert': 'Dessert',
      'boisson': 'Boisson',
      'autre': 'Autre'
    };
    return categories[category] || category;
  }

  getMenuStatutName(statut: string): string {
    const statuts: { [key: string]: string } = {
      'ACTIF': 'Actif',
      'INACTIF': 'Inactif',
      'DISPONIBLE': 'Disponible',
      'INDISPONIBLE': 'Indisponible',
      'SAISONNIER': 'Saisonnier'
    };
    return statuts[statut] || statut;
  }

  // Nouvelles méthodes pour la gestion des cartes de menu

  /**
   * Ajouter un menu au panier
   */
  addMenuToPanier(menu: MenuResponse): void {
    // Vérifier que l'utilisateur est connecté
    const currentUser = this.authService.getStoredUser();
    if (!currentUser) {
      Swal.fire({
        title: 'Connexion requise',
        text: 'Vous devez être connecté pour ajouter des articles au panier.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Se connecter',
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
          this.router.navigate(['/login']);
        }
      });
      return;
    }

    // Vérifier que le menu est disponible
    if (menu.etat !== 'DISPONIBLE' || menu.statut !== 'ACTIF') {
      Swal.fire({
        title: 'Menu indisponible',
        text: 'Ce menu n\'est actuellement pas disponible à la commande.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    // Mapper MenuResponse vers PanierItem avec informations du restaurant
    const panierItem: PanierItem = {
      trackingIdMenu: menu.trackingId,  // ✅ Correspond au backend
      nom: menu.nom,
      prix: menu.prix,
      quantite: 1,
      imageURL: menu.images && menu.images.length > 0 ? this.baseUrl + menu.images[0] : '/assets/images/placeholder-menu.jpg',
      // Champs locaux pour l'affichage
      etablissementTrackingId: menu.etablissementTrackingId,
      etablissementNom: menu.nomEtablissement,
      etablissementAdresse: menu.localisationEtablissement
    };

    // Ajouter au panier
    this.panierService.addToPanier(panierItem);

    // Afficher un message de succès
    Swal.fire({
      title: 'Ajouté au panier !',
      html: `
        <div class="text-start">
          <p><strong>${menu.nom}</strong> a été ajouté à votre panier.</p>
          <hr>
          <p class="mb-1"><i class="bi bi-tag me-2"></i>Prix : <strong>${menu.prix} FCFA</strong></p>
        </div>
      `,
      icon: 'success',
      showCancelButton: true,
      confirmButtonText: '<i class="bi bi-cart-check me-1"></i> Voir le panier',
      cancelButtonText: 'Continuer mes achats',
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d'
    }).then((result) => {
      if (result.isConfirmed) {
        this.router.navigate(['/goreserve/panier']);
      }
    });
  }

  editMenu(menu: any): void {
    console.log('Modifier le menu :', menu);
    // Remplir le formulaire avec les données du menu
    this.menuForm.patchValue({
      nom: menu.nom,
      categorie: menu.categorie,
      prix: menu.prix,
      tempsPreparation: menu.tempsPreparation,
      description: menu.description,
      etat: menu.etat,
      statut: menu.statut,
      special: menu.special || false
    });
    this.isAddingMenu = true;
  }

  // Méthodes pour la gestion des heures de travail
  addHeuresTravail(): void {
    if (this.heuresTravailForm.valid && this.restaurant) {
      const hoursData: HeuresTravailRequest = {
        ...this.heuresTravailForm.value,
        etablissementTrackingId: this.restaurant.trackingId
      };
      
      this.heuresTravailService.createHeuresTravail(hoursData).subscribe({
        next: (newHours) => {
          this.heuresTravail.push(newHours);
          this.heuresTravailForm.reset();
          this.isAddingHeuresTravail = false;
          console.log('Heures de travail ajoutées :', newHours);
          
          Swal.fire({
            icon: 'success',
            title: 'Succès',
            text: 'Les heures de travail ont été ajoutées avec succès.',
            confirmButtonText: 'OK'
          });
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout des heures :', error);
          
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Impossible d\'ajouter les heures de travail.',
            confirmButtonText: 'OK'
          });
        }
      });
    }
  }

  editHeuresTravail(hours: HeuresTravailResponse): void {
    console.log('Modifier les heures :', hours);
    // Remplir le formulaire avec les données des heures
    this.heuresTravailForm.patchValue({
      jourSemaine: hours.jourSemaine,
      heureOuverture: hours.heureOuverture,
      heureFermeture: hours.heureFermeture,
      estFerme: hours.estFerme
    });
    this.isAddingHeuresTravail = true;
  }

  deleteHeuresTravail(hoursId: string): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action supprimera définitivement ces heures de travail.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.heuresTravailService.deleteHeuresTravail(hoursId).subscribe({
          next: () => {
            this.heuresTravail = this.heuresTravail.filter(hours => hours.trackingId !== hoursId);
    console.log('Heures de travail supprimées :', hoursId);
            
            Swal.fire({
              icon: 'success',
              title: 'Supprimé',
              text: 'Les heures de travail ont été supprimées avec succès.',
              confirmButtonText: 'OK'
            });
          },
          error: (error) => {
            console.error('Erreur lors de la suppression des heures :', error);
            
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: 'Impossible de supprimer les heures de travail.',
              confirmButtonText: 'OK'
            });
          }
        });
      }
    });
  }

  cancelAddHeuresTravail(): void {
    this.heuresTravailForm.reset();
    this.isAddingHeuresTravail = false;
  }

  getDayName(jourSemaine: string): string {
    const days: { [key: string]: string } = {
      'lundi': 'Lundi',
      'mardi': 'Mardi',
      'mercredi': 'Mercredi',
      'jeudi': 'Jeudi',
      'vendredi': 'Vendredi',
      'samedi': 'Samedi',
      'dimanche': 'Dimanche'
    };
    return days[jourSemaine] || jourSemaine;
  }

  formatWorkingHours(heure: HeuresTravailResponse): string {
    if (heure.estFerme) {
      return 'Fermé';
    }
    
    if (!heure.heureOuverture || !heure.heureFermeture) {
      return 'Ouvert toute la journée';
    }
    
    // Formater les heures au format français (HH:MM)
    const heureOuverture = this.formatTime(heure.heureOuverture);
    const heureFermeture = this.formatTime(heure.heureFermeture);
    
    return `${heureOuverture} - ${heureFermeture}`;
  }

  formatTime(timeString: string): string {
    if (!timeString) return '';
    
    // Si c'est déjà au format HH:MM, le retourner tel quel
    if (timeString.includes(':')) {
      return timeString;
    }
    
    // Si c'est au format HHMM, ajouter les deux points
    if (timeString.length === 4) {
      return `${timeString.substring(0, 2)}:${timeString.substring(2, 4)}`;
    }
    
    return timeString;
  }


  // Méthodes pour gérer la navigation du carousel des menus
  getCurrentMenuImageIndex(menuId: string): number {
    return this.menuCurrentImages[menuId] || 0;
  }

  setCurrentMenuImageIndex(menuId: string, index: number): void {
    this.menuCurrentImages[menuId] = index;
  }

  previousMenuImage(menuId: string, totalImages: number): void {
    const currentIndex = this.getCurrentMenuImageIndex(menuId);
    const newIndex = currentIndex > 0 ? currentIndex - 1 : totalImages - 1;
    this.setCurrentMenuImageIndex(menuId, newIndex);
  }

  nextMenuImage(menuId: string, totalImages: number): void {
    const currentIndex = this.getCurrentMenuImageIndex(menuId);
    const newIndex = currentIndex < totalImages - 1 ? currentIndex + 1 : 0;
    this.setCurrentMenuImageIndex(menuId, newIndex);
  }

  goToMenuImage(menuId: string, index: number): void {
    this.setCurrentMenuImageIndex(menuId, index);
  }

  // Propriétés pour le modal de détails de menu
  selectedMenu: any | null = null;
  isMenuModalOpen: boolean = false;
  modalCurrentImageIndex: number = 0;

  // Modal détails politique
  selectedPolitique: PolitiqueRestaurantResponse | null = null;
  isPolitiqueModalOpen: boolean = false;

  // Modal détails service
  selectedService: RestaurantServiceResponse | null = null;
  isServiceModalOpen: boolean = false;

  // Méthodes pour le modal de détails de menu
  viewMenuDetails(menu: any): void {
    console.log('Voir détails du menu :', menu);
    this.selectedMenu = menu;
    this.modalCurrentImageIndex = 0; // Réinitialiser l'index du modal
    this.isMenuModalOpen = true;
  }

  closeMenuModal(): void {
    this.isMenuModalOpen = false;
    this.selectedMenu = null;
  }

  // Méthodes pour le modal de politique
  viewPolitiqueDetails(politique: PolitiqueRestaurantResponse): void {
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

  // Méthodes pour le modal de service
  viewServiceDetails(service: RestaurantServiceResponse): void {
    console.log('Voir détails du service :', service);
    this.selectedService = service;
    this.isServiceModalOpen = true;
  }

  closeServiceModal(): void {
    this.isServiceModalOpen = false;
    this.selectedService = null;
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

  // Méthode pour obtenir le nom de l'état du menu
  getMenuEtatName(etat: string): string {
    const etats: { [key: string]: string } = {
      'DISPONIBLE': 'Disponible',
      'INDISPONIBLE': 'Indisponible',
      'EN_PREPARATION': 'En préparation',
      'EPUISE': 'Épuisé'
    };
    return etats[etat] || etat;
  }

  // Méthodes pour le modal de réservation de service
  openReservationModal(service: RestaurantServiceResponse): void {
    this.selectedServiceForReservation = service;
    this.isReservationModalOpen = true;
    this.reservationForm.reset();
    this.reservationForm.patchValue({
      nombrePersonnes: 1
    });
  }

  closeReservationModal(): void {
    this.isReservationModalOpen = false;
    this.selectedServiceForReservation = null;
    this.reservationForm.reset();
  }

  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  reserverTable(): void {
    this.isTableReservationModalOpen = true;
    this.tableReservationForm.reset();
    
    // Récupérer les informations de l'utilisateur connecté
    const currentUser = this.authService.getStoredUser();
    
    this.tableReservationForm.patchValue({
      nombrePersonnes: 2,
      dateReservation: this.getTodayDate(),
      nomClient: currentUser ? `${currentUser.prenom || ''} ${currentUser.nom || ''}`.trim() : '',
      email: currentUser?.email || '',
      telephone: currentUser?.telephone || ''
    });
  }

  closeTableReservationModal(): void {
    this.isTableReservationModalOpen = false;
    this.tableReservationForm.reset();
    this.isSubmittingTableReservation = false;
  }

  submitTableReservation(): void {
    if (this.tableReservationForm.valid && this.restaurant) {
      this.isSubmittingTableReservation = true;
      
      const currentUser = this.authService.getStoredUser();
      
      const reservationRequest: ReservationTableRequest = {
        dateReservation: this.tableReservationForm.value.dateReservation,
        heureReservation: this.tableReservationForm.value.heureReservation,
        nombrePersonnes: this.tableReservationForm.value.nombrePersonnes,
        nomClient: this.tableReservationForm.value.nomClient,
        email: this.tableReservationForm.value.email,
        telephone: this.tableReservationForm.value.telephone,
        etablissementTrackingId: this.restaurant.trackingId,
        utilisateurTrackingId: currentUser?.trackingId || ''
      };

      console.log('Données de réservation de table:', reservationRequest);

      // Appel API réel pour créer la réservation
      this.reservationTableService.createReservation(reservationRequest).subscribe({
        next: (response) => {
          console.log('Réservation créée avec succès:', response);
          
          // Envoyer une notification au gérant
          this.envoyerNotificationGerantReservation(response, reservationRequest);
          
          this.isSubmittingTableReservation = false;
          this.closeTableReservationModal();
          
          Swal.fire({
            title: 'Demande de réservation envoyée !',
            html: `
              <div style="text-align: left;">
                <p><strong>Détails de votre réservation :</strong></p>
                <ul style="list-style: none; padding-left: 0;">
                  <li>📅 Date : ${reservationRequest.dateReservation}</li>
                  <li>🕐 Heure : ${reservationRequest.heureReservation}</li>
                  <li>👥 Nombre de personnes : ${reservationRequest.nombrePersonnes}</li>
                </ul>
                <hr>
                <p><strong>📋 Prochaines étapes :</strong></p>
                <ol style="text-align: left; padding-left: 20px;">
                  <li>🏪 Le restaurant examinera votre demande</li>
                  <li>✅ Si acceptée, une facture sera générée</li>
                  <li>💳 Vous devrez procéder au paiement de la facture</li>
                  <li>🎉 Votre réservation sera alors confirmée</li>
                </ol>
                <p style="color: #856404; background-color: #fff3cd; padding: 10px; border-radius: 5px; margin-top: 15px;">
                  <i class="fas fa-info-circle"></i> Vous recevrez une notification par email dès que le restaurant confirmera votre réservation.
                </p>
                <p style="color: #155724; background-color: #d4edda; padding: 10px; border-radius: 5px; margin-top: 10px;">
                  <i class="fas fa-bell"></i> Le gérant du restaurant a été notifié de votre demande de réservation.
                </p>
              </div>
            `,
            icon: 'info',
            confirmButtonText: 'J\'ai compris',
            confirmButtonColor: '#5143D9',
            width: '600px'
          });
        },
        error: (error) => {
          console.error('Erreur lors de la création de la réservation:', error);
          this.isSubmittingTableReservation = false;
          
          Swal.fire({
            title: 'Erreur',
            text: 'Une erreur est survenue lors de l\'envoi de votre réservation. Veuillez réessayer.',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#d33'
          });
        }
      });
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.tableReservationForm.controls).forEach(key => {
        this.tableReservationForm.get(key)?.markAsTouched();
      });
    }
  }

  submitReservation(): void {
    if (this.reservationForm.valid && this.selectedServiceForReservation) {
      this.isSubmittingReservation = true;
      
      // Simulation d'une soumission de réservation
      setTimeout(() => {
        this.isSubmittingReservation = false;
        
        // Afficher un message de succès
        Swal.fire({
          title: 'Réservation confirmée !',
          text: `Votre réservation pour le service "${this.selectedServiceForReservation?.nom}" a été enregistrée avec succès.`,
          icon: 'success',
          confirmButtonText: 'OK'
        }).then(() => {
          this.closeReservationModal();
        });
      }, 2000);
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.reservationForm.controls).forEach(key => {
        this.reservationForm.get(key)?.markAsTouched();
      });
    }
  }

  /**
   * Envoie une notification au gérant de l'établissement lors d'une réservation de table
   */
  private envoyerNotificationGerantReservation(reservation: any, reservationRequest: ReservationTableRequest): void {
    if (!this.restaurant?.gerantTrackingId) {
      console.warn('Aucun gérantTrackingId trouvé pour cet établissement');
      return;
    }

    const notificationRequest: NotificationRequest = {
      titre: 'Nouvelle réservation de table 🍽️',
      message: `Nouvelle réservation de table pour ${reservationRequest.nombrePersonnes} personne(s) le ${this.formatDateReservation(reservationRequest.dateReservation)} à ${reservationRequest.heureReservation}. Client: ${reservationRequest.nomClient} (${reservationRequest.telephone}).`,
      utilisateur: this.restaurant.gerantTrackingId,
      lu: false,
      dateEnvoi: new Date().toISOString()
    };

    console.log('=== ENVOI NOTIFICATION AU GÉRANT (RÉSERVATION TABLE) ===');
    console.log('Gérant:', this.restaurant.gerantTrackingId);
    console.log('Établissement:', this.restaurant.nom);
    console.log('Réservation:', reservation.trackingId);
    console.log('Client:', reservationRequest.nomClient);
    console.log('Date:', reservationRequest.dateReservation);
    console.log('Heure:', reservationRequest.heureReservation);
    console.log('Personnes:', reservationRequest.nombrePersonnes);
    console.log('======================================================');

    this.notificationService.saveNotification(notificationRequest).subscribe({
      next: (notification) => {
        console.log('Notification de réservation de table envoyée au gérant:', notification);
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi de la notification de réservation au gérant:', error);
        // Ne pas bloquer l'interface si la notification échoue
      }
    });
  }

  /**
   * Formate une date de réservation pour l'affichage
   */
  private formatDateReservation(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }
}