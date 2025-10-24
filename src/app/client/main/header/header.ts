import { Component, Inject, OnDestroy, OnInit, ViewChild, ElementRef } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Utilisateur } from '../../../models/Utilisateur';
import { NotificationResponse as MyNotification } from '../../../models/NotificationResponse';
import { NotificationService } from '../../../services/notification/notification';
import { PanierService } from '../../../services/panier/panier.service';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth/auth';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {
	@ViewChild('notificationDropdown', { static: false }) notificationDropdown!: ElementRef;
	
	currentTheme: 'light' | 'dark' | 'auto' = 'auto';
	private mediaQueryList?: MediaQueryList;
	private mediaQueryListener?: (this: MediaQueryList, ev: MediaQueryListEvent) => any;
	oUtilisateur: Utilisateur = {} as Utilisateur;
	notifications: MyNotification[] = [];
	unreadCount = 0;
	selectedNotification?: MyNotification;
	panierCount = 0;

	constructor(@Inject(DOCUMENT) private document: Document,
		private serviceAuth: AuthService,
		private router: Router,
		private notifService: NotificationService,
		private panierService: PanierService
	) {}

	ngOnInit(): void {
		this.serviceAuth.currentUser$.subscribe(user => {
		if (user) {
			this.oUtilisateur = user;
			this.notifService.init(user.trackingId);
			// Initialiser le panier avec l'email de l'utilisateur
			this.panierService.setUserId(user.email);
		}
		});
	
		this.notifService.notifications$.subscribe(n => this.notifications = n);
		this.notifService.unreadCount$.subscribe(c => this.unreadCount = c);
		
		// Abonnement au service panier pour mettre à jour le compteur
		this.panierService.getPanierItems().subscribe(items => {
			this.panierCount = items.reduce((sum, item) => sum + item.quantite, 0);
		});

		const saved = localStorage.getItem('theme-preference') as 'light' | 'dark' | 'auto' | null;
		this.currentTheme = saved ?? 'auto';
		this.applyTheme(this.currentTheme);

		// Écoute les changements système si auto
		this.mediaQueryList = window.matchMedia('(prefers-color-scheme: dark)');
		this.mediaQueryListener = () => {
			if (this.currentTheme === 'auto') this.applyTheme('auto');
		};
		this.mediaQueryList.addEventListener('change', this.mediaQueryListener);
	}

	ngOnDestroy(): void {
		if (this.mediaQueryList && this.mediaQueryListener) {
			this.mediaQueryList.removeEventListener('change', this.mediaQueryListener);
		}
	}

	setTheme(theme: 'light' | 'dark' | 'auto'): void {
		this.currentTheme = theme;
		localStorage.setItem('theme-preference', theme);
		this.applyTheme(theme);
	}

	private applyTheme(theme: 'light' | 'dark' | 'auto'): void {
		const root = this.document.documentElement; // <html>
		if (theme === 'auto') {
			const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
			root.setAttribute('data-bs-theme', prefersDark ? 'dark' : 'light');
			return;
		}
		root.setAttribute('data-bs-theme', theme);
	}

	getRelativeTime(dateString?: string): string {
		if (!dateString) return '';
		const date = new Date(dateString);
		return formatDistanceToNow(date, { addSuffix: true, locale: fr });
		}
	  
	  
		get unreadNotifications(): MyNotification[] {
		  return this.notifications.filter(n => !n.lu);
		}
	  
	  
		markAsRead(id: string) {
		  this.notifService.markAsRead(id);
		}
	  
		markAllAsRead() {
		  this.notifService.markAllAsRead();
		}
	  
		logout() {
	  
		  if (this.oUtilisateur.trackingId) {
			this.serviceAuth.logoutServer(this.oUtilisateur.trackingId).subscribe({
			  next: () => {
				this.notifService.disconnect();
				this.serviceAuth.logout();
				this.router.navigate(['/login']);
			  },
			  error: err => {
				console.error("Erreur lors du logout serveur :", err);
				this.serviceAuth.logout();
				this.router.navigate(['/login']);
			  }
			});
		  } else {
			this.serviceAuth.logout();
			this.router.navigate(['/login']);
		  }
		}
	  
				openNotification(n: MyNotification) {
		// Fermer le dropdown des notifications
		if (this.notificationDropdown && this.notificationDropdown.nativeElement) {
			const dropdownElement = this.notificationDropdown.nativeElement;
			const dropdown = (window as any).bootstrap?.Dropdown.getInstance(dropdownElement);
			if (dropdown) {
				dropdown.hide();
			}
		}
		
		this.selectNotification(n);
		this.markAsRead(n.trackingId);
	}
	  
		
	  
		selectNotification(n: MyNotification) {
		  this.selectedNotification = n;
		}

		openPanier() {
			// Navigation vers la page panier
			this.router.navigate(['/goreserve/panier']);
		}
}
