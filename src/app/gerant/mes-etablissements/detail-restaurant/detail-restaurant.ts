import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EtablissementResponse } from '../../../models/EtablissementResponse';
import { EtablissementService } from '../../../services/etablissement/etablissement';
import { environment } from '../../../../environments/environment.development';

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
  restaurantServices: any[] = [];
  restaurantEquipments: any[] = [];
  restaurantPolicies: any[] = [];
  isLoading: boolean = true;
  error: string = '';
  protected apiUrl = environment.apiUrl;
  protected baseUrl = environment.baseUrl;

  // Formulaire pour l'ajout de menu
  menuForm: FormGroup;
  isAddingMenu: boolean = false;
  selectedImages: FilePreview[] = [];
  imageFiles: File[] = [];

  // Formulaire pour l'ajout de service
  serviceForm: FormGroup;
  isAddingService: boolean = false;

  // Formulaire pour l'ajout d'équipement
  equipmentForm: FormGroup;
  isAddingEquipment: boolean = false;

  // Formulaire pour l'ajout de politique
  policyForm: FormGroup;
  isAddingPolicy: boolean = false;

  // Formulaire pour les heures de travail
  workingHoursForm: FormGroup;
  isAddingWorkingHours: boolean = false;
  workingHours: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private etablissementService: EtablissementService,
    private fb: FormBuilder
  ) {
    this.menuForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      preparationTime: ['', Validators.required],
      availability: ['available', Validators.required],
      status: ['active', Validators.required],
      isSpecial: [false]
    });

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

    this.workingHoursForm = this.fb.group({
      dayOfWeek: ['', Validators.required],
      openingTime: [''],
      closingTime: [''],
      isClosed: [false]
    });
  }

  ngOnInit(): void {
    this.loadRestaurantDetails();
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
        this.loadRestaurantPolicies(restaurant.trackingId);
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
    this.restaurantServices = this.getDemoServices();
  }

  getDemoServices(): any[] {
    return [
      {
        id: 1,
        name: 'Service de Traiteur',
        category: 'catering',
        description: 'Service de traiteur pour événements privés et d\'entreprise',
        price: 50000,
        duration: 'Toute la journée',
        availability: 'business',
        status: 'active',
        requiresReservation: true,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 2,
        name: 'Livraison à Domicile',
        category: 'delivery',
        description: 'Service de livraison dans un rayon de 10km',
        price: 2000,
        duration: '30-45min',
        availability: 'business',
        status: 'active',
        requiresReservation: false,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 3,
        name: 'Service de Bar',
        category: 'bar',
        description: 'Bar avec cocktails et boissons premium',
        price: 0,
        duration: 'Toute la soirée',
        availability: 'business',
        status: 'active',
        requiresReservation: false,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 4,
        name: 'Événements Privés',
        category: 'events',
        description: 'Organisation d\'anniversaires, mariages et événements',
        price: 100000,
        duration: 'Toute la journée',
        availability: 'business',
        status: 'active',
        requiresReservation: true,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 5,
        name: 'Menu Dégustation',
        category: 'tasting',
        description: 'Menu dégustation avec accords mets et vins',
        price: 25000,
        duration: '2h30',
        availability: 'business',
        status: 'active',
        requiresReservation: true,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 6,
        name: 'Cours de Cuisine',
        category: 'cooking',
        description: 'Ateliers de cuisine avec chef professionnel',
        price: 15000,
        duration: '3h',
        availability: 'business',
        status: 'active',
        requiresReservation: true,
        restaurantId: this.restaurant?.trackingId || '0'
      }
    ];
  }

  addService(): void {
    if (this.serviceForm.valid && this.restaurant) {
      const serviceData = {
        ...this.serviceForm.value,
        restaurantId: this.restaurant.trackingId
      };

      const newService = {
        id: Date.now(),
        ...serviceData
      };
      this.restaurantServices.push(newService);
      this.serviceForm.reset();
      this.isAddingService = false;
      console.log('Service ajouté avec succès :', newService);
    }
  }

  deleteService(serviceId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) {
      this.restaurantServices = this.restaurantServices.filter(s => s.id !== serviceId);
      console.log('Service supprimé avec succès');
    }
  }

  toggleServiceStatus(service: any): void {
    const newStatus = service.status === 'active' ? 'inactive' : 'active';
    service.status = newStatus;
    console.log('Statut du service mis à jour :', service);
  }

  cancelAddService(): void {
    this.serviceForm.reset();
    this.isAddingService = false;
  }

  getServiceIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'catering': 'fas fa-utensils',
      'delivery': 'fas fa-motorcycle',
      'bar': 'fas fa-wine-glass-alt',
      'events': 'fas fa-calendar-alt',
      'tasting': 'fas fa-wine-bottle',
      'cooking': 'fas fa-mortar-pestle',
      'other': 'fas fa-cog'
    };
    return icons[category] || 'fas fa-cog';
  }

  getCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'catering': 'Traiteur',
      'delivery': 'Livraison',
      'bar': 'Bar',
      'events': 'Événements',
      'tasting': 'Dégustation',
      'cooking': 'Cuisine',
      'other': 'Autre'
    };
    return categories[category] || category;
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
  loadRestaurantPolicies(restaurantId: string): void {
    this.restaurantPolicies = this.getDemoPolicies();
  }

  getDemoPolicies(): any[] {
    return [
      {
        id: 1,
        title: 'Politique de Réservation',
        category: 'reservation',
        description: 'Conditions de réservation et d\'annulation',
        content: 'Les réservations sont confirmées par téléphone ou email. Annulation gratuite jusqu\'à 2h avant l\'heure de réservation. En cas de retard de plus de 15 minutes, la table peut être réattribuée.',
        priority: 'high',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 2,
        title: 'Politique de Paiement',
        category: 'payment',
        description: 'Modalités de paiement acceptées',
        content: 'Nous acceptons les cartes de crédit, les paiements en espèces et les paiements mobiles. Pour les groupes de plus de 8 personnes, un service de 15% est automatiquement ajouté.',
        priority: 'high',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: true,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 3,
        title: 'Code Vestimentaire',
        category: 'dress_code',
        description: 'Règles vestimentaires pour les clients',
        content: 'Tenue décontractée élégante requise. Pas de shorts, tongs ou casquettes autorisés. Les hommes doivent porter une chemise ou polo.',
        priority: 'medium',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: false,
        restaurantId: this.restaurant?.trackingId || '0'
      },
      {
        id: 4,
        title: 'Politique des Enfants',
        category: 'children',
        description: 'Conditions d\'accueil des enfants',
        content: 'Les enfants de moins de 12 ans sont les bienvenus jusqu\'à 20h00. Menu enfant disponible. Les enfants doivent être accompagnés d\'un adulte responsable.',
        priority: 'medium',
        applicableTo: 'all_guests',
        effectiveDate: '2023-01-01',
        isActive: true,
        isMandatory: false,
        restaurantId: this.restaurant?.trackingId || '0'
      }
    ];
  }

  addPolicy(): void {
    if (this.policyForm.valid && this.restaurant) {
      const policyData = {
        ...this.policyForm.value,
        restaurantId: this.restaurant.trackingId
      };

      const newPolicy = {
        id: Date.now(),
        ...policyData
      };
      this.restaurantPolicies.push(newPolicy);
      this.policyForm.reset();
      this.isAddingPolicy = false;
      console.log('Politique ajoutée avec succès :', newPolicy);
    }
  }

  deletePolicy(policyId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette politique ?')) {
      this.restaurantPolicies = this.restaurantPolicies.filter(p => p.id !== policyId);
      console.log('Politique supprimée avec succès');
    }
  }

  togglePolicyStatus(policy: any): void {
    policy.isActive = !policy.isActive;
    console.log('Statut de la politique mis à jour :', policy);
  }

  toggleMandatoryStatus(policy: any): void {
    policy.isMandatory = !policy.isMandatory;
    console.log('Statut obligatoire de la politique mis à jour :', policy);
  }

  cancelAddPolicy(): void {
    this.policyForm.reset();
    this.isAddingPolicy = false;
  }

  getPolicyIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'reservation': 'fas fa-calendar-check',
      'payment': 'fas fa-credit-card',
      'dress_code': 'fas fa-tshirt',
      'children': 'fas fa-child',
      'other': 'fas fa-file-contract'
    };
    return icons[category] || 'fas fa-file-contract';
  }

  getPolicyCategoryName(category: string): string {
    const categories: { [key: string]: string } = {
      'reservation': 'Réservation',
      'payment': 'Paiement',
      'dress_code': 'Code vestimentaire',
      'children': 'Enfants',
      'other': 'Autre'
    };
    return categories[category] || category;
  }

  getPriorityName(priority: string): string {
    const priorities: { [key: string]: string } = {
      'low': 'Faible',
      'medium': 'Moyenne',
      'high': 'Élevée',
      'critical': 'Critique'
    };
    return priorities[priority] || priority;
  }

  getApplicableToName(applicableTo: string): string {
    const applicable: { [key: string]: string } = {
      'all_guests': 'Tous les clients',
      'domestic_guests': 'Clients nationaux',
      'international_guests': 'Clients internationaux',
      'group_bookings': 'Réservations de groupe',
      'corporate_bookings': 'Réservations d\'entreprise'
    };
    return applicable[applicableTo] || applicableTo;
  }

  hasLicenceDocuments(): boolean {
    return !!(this.restaurant?.imagesLicenceExploitation && this.restaurant.imagesLicenceExploitation.length > 0);
  }

  // Méthodes pour le menu
  loadRestaurantMenus(trackingId: string): void {
    // Pour l'instant, on utilise des données de démonstration
    this.restaurantMenus = this.getDemoRestaurantMenus();
  }

  getDemoRestaurantMenus(): any[] {
    return [
      {
        id: 1,
        name: 'Poulet grillé aux herbes',
        category: 'plat_principal',
        description: 'Poulet mariné aux herbes de Provence, servi avec des légumes de saison',
        price: 4500,
        preparationTime: '25 min',
        availability: 'available',
        status: 'active',
        isSpecial: true
      },
      {
        id: 2,
        name: 'Salade César',
        category: 'entree',
        description: 'Salade fraîche avec croûtons, parmesan et sauce césar maison',
        price: 2500,
        preparationTime: '10 min',
        availability: 'available',
        status: 'active',
        isSpecial: false
      },
      {
        id: 3,
        name: 'Tiramisu',
        category: 'dessert',
        description: 'Dessert italien traditionnel au café et mascarpone',
        price: 2000,
        preparationTime: '15 min',
        availability: 'available',
        status: 'active',
        isSpecial: false
      },
      {
        id: 4,
        name: 'Jus de fruits frais',
        category: 'boisson',
        description: 'Jus de fruits pressés du jour',
        price: 1500,
        preparationTime: '5 min',
        availability: 'available',
        status: 'active',
        isSpecial: false
      }
    ];
  }

  addMenu(): void {
    if (this.selectedImages.length < 2) {
      alert('Veuillez sélectionner au moins 2 images pour ce plat.');
      return;
    }

    if (this.menuForm.valid) {
      const newMenu = {
        id: Date.now(),
        ...this.menuForm.value,
        images: this.imageFiles
      };
      this.restaurantMenus.push(newMenu);
      this.menuForm.reset();
      this.selectedImages = [];
      this.imageFiles = [];
      this.isAddingMenu = false;
      console.log('Nouveau plat ajouté :', newMenu);
    }
  }

  cancelAddMenu(): void {
    this.menuForm.reset();
    this.selectedImages = [];
    this.imageFiles = [];
    this.isAddingMenu = false;
  }

  onImagesSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    if (!files) return;

    // Limiter à 10 fichiers maximum
    if (files.length > 10) {
      alert('Vous ne pouvez sélectionner que 10 images maximum.');
      return;
    }

    // Vider les tableaux existants
    this.selectedImages = [];
    this.imageFiles = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Vérifier que c'est bien une image
      if (!file.type.startsWith('image/')) {
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageFiles.push(file);
        this.selectedImages.push({
          name: file.name,
          size: this.formatFileSize(file.size),
          preview: e.target.result,
          file: file
        });
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number): void {
    this.selectedImages.splice(index, 1);
    this.imageFiles.splice(index, 1);
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }


  deleteMenu(menuId: number): void {
    this.restaurantMenus = this.restaurantMenus.filter(menu => menu.id !== menuId);
    console.log('Plat supprimé :', menuId);
  }

  toggleMenuStatus(menu: any): void {
    menu.status = menu.status === 'active' ? 'inactive' : 'active';
    console.log('Statut du plat modifié :', menu);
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

  // Nouvelles méthodes pour la gestion des cartes de menu
  viewMenuDetails(menu: any): void {
    console.log('Voir détails du menu :', menu);
    // TODO: Implémenter la logique pour afficher les détails du menu
  }

  editMenu(menu: any): void {
    console.log('Modifier le menu :', menu);
    // TODO: Implémenter la logique pour modifier le menu
    // Remplir le formulaire avec les données du menu
    this.menuForm.patchValue({
      name: menu.name,
      category: menu.category,
      price: menu.price,
      preparationTime: menu.preparationTime,
      description: menu.description,
      availability: menu.availability,
      status: menu.status,
      isSpecial: menu.isSpecial || false
    });
    this.isAddingMenu = true;
  }

  // Méthodes pour la gestion des heures de travail
  addWorkingHours(): void {
    if (this.workingHoursForm.valid) {
      const hoursData = this.workingHoursForm.value;
      
      // Pour la démonstration, ajouter les heures localement
      const newHours = {
        id: 'hours-' + Date.now(),
        ...hoursData
      };
      this.workingHours.push(newHours);
      this.workingHoursForm.reset();
      this.isAddingWorkingHours = false;
      console.log('Heures de travail ajoutées :', newHours);

      // En production, décommenter ce code :
      /*
      this.workingHoursService.createWorkingHours(hoursData).subscribe({
        next: (newHours) => {
          this.workingHours.push(newHours);
          this.workingHoursForm.reset();
          this.isAddingWorkingHours = false;
          console.log('Heures de travail ajoutées :', newHours);
        },
        error: (error) => {
          console.error('Erreur lors de l\'ajout des heures :', error);
        }
      });
      */
    }
  }

  editWorkingHours(hours: any): void {
    console.log('Modifier les heures :', hours);
    // Remplir le formulaire avec les données des heures
    this.workingHoursForm.patchValue({
      dayOfWeek: hours.dayOfWeek,
      openingTime: hours.openingTime,
      closingTime: hours.closingTime,
      isClosed: hours.isClosed
    });
    this.isAddingWorkingHours = true;
  }

  deleteWorkingHours(hoursId: string): void {
    this.workingHours = this.workingHours.filter(hours => hours.id !== hoursId);
    console.log('Heures de travail supprimées :', hoursId);
  }

  cancelAddWorkingHours(): void {
    this.workingHoursForm.reset();
    this.isAddingWorkingHours = false;
  }

  getDayName(dayOfWeek: string): string {
    const days: { [key: string]: string } = {
      'lundi': 'Lundi',
      'mardi': 'Mardi',
      'mercredi': 'Mercredi',
      'jeudi': 'Jeudi',
      'vendredi': 'Vendredi',
      'samedi': 'Samedi',
      'dimanche': 'Dimanche'
    };
    return days[dayOfWeek] || dayOfWeek;
  }
}