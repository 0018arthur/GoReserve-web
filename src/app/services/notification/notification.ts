import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { NotificationRequest } from '../../models/NotificationRequest';
import { NotificationResponse } from '../../models/NotificationResponse';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private stompClient!: Client;
  private subscription: StompSubscription | null = null;

  private notificationsSubject = new BehaviorSubject<NotificationResponse[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  private userTrackingId!: string;

  private isInitialized = false;


  constructor(private http: HttpClient) {}

  /** Charge les notifications existantes du backend */
  private loadNotifications() {
    this.http.get<NotificationResponse[]>(`${environment.apiUrl}notifications/user/${this.userTrackingId}`)
      .subscribe(notifs => {
        this.notificationsSubject.next(notifs);
        this.updateUnreadCount(notifs);
        localStorage.setItem('notifications', JSON.stringify(notifs));
      });
  }

  /** Initialise le service avec l'identifiant utilisateur */
  init(userTrackingId: string) {
    if (this.isInitialized) return;

    this.isInitialized = true;
    this.userTrackingId = userTrackingId;

    this.loadNotifications();
    this.connectWebSocket();
  }


  /** Connexion WebSocket via STOMP + SockJS */
  private connectWebSocket() {
    const socket = new SockJS('http://localhost:8080/ws');
    this.stompClient = new Client({
      webSocketFactory: () => socket as WebSocket,
      reconnectDelay: 5000,
      debug: str => console.log('[STOMP DEBUG]', str)
    });

    this.stompClient.onConnect = () => {
      console.log('[NotificationService] WebSocket connecté !');
      try {
        this.subscription = this.stompClient.subscribe(
        `/topic/notifications/${this.userTrackingId}`,
        (message: IMessage) => {
          const notif: NotificationResponse = JSON.parse(message.body);

          // 🔐 Sécurité supplémentaire : vérifie que c’est bien pour cet utilisateur
          console.log(notif.utilisateurTrackingId);
          console.log(this.userTrackingId);
          if (notif && notif.utilisateurTrackingId === this.userTrackingId) {
            const current = [notif, ...this.notificationsSubject.value];
            this.notificationsSubject.next(current);
            this.updateUnreadCount(current);
            localStorage.setItem('notifications', JSON.stringify(current));
          }
        }
      );
        console.log('[NotificationService] Abonnement STOMP réussi au topic:', `/topic/notifications/${this.userTrackingId}`);
      } catch (e) {
        console.error('[NotificationService] Erreur lors de la souscription STOMP:', e);
      }
    };

    this.stompClient.onStompError = (frame) => {
      console.error('[NotificationService] Erreur STOMP :', frame);
    };
    this.stompClient.onWebSocketError = (event) => {
      console.error('[NotificationService] Erreur WebSocket :', event);
    };
    this.stompClient.onWebSocketClose = (event) => {
      console.warn('[NotificationService] WebSocket fermé :', event);
    };

    this.stompClient.activate();
  }

  /** Envoie une nouvelle notification */
  saveNotification(notification: NotificationRequest): Observable<NotificationResponse> {
    return this.http.post<NotificationResponse>(`${environment.apiUrl}notifications/save`, notification);
  }

  /** Met à jour le nombre de notifications non lues */
  private updateUnreadCount(notifs: NotificationResponse[]) {
    const count = notifs.filter(n => !n.lu).length;
    this.unreadCountSubject.next(count);
  }

  /** Marque une notification comme lue */
  markAsRead(id: string) {
    return this.http.put(`${environment.apiUrl}notifications/${id}/lu`, {}).subscribe(() => {
      const updated = this.notificationsSubject.value.map(n =>
        n.trackingId === id ? { ...n, lu: true } : n
      );
      this.notificationsSubject.next(updated);
      this.updateUnreadCount(updated);
      localStorage.setItem('notifications', JSON.stringify(updated));
    });
  }

  /** Marque toutes les notifications comme lues */
  markAllAsRead() {
    this.notificationsSubject.value
      .filter(n => !n.lu)
      .forEach(n => this.markAsRead(n.trackingId));
  }

  /** Déconnexion WebSocket */
  disconnect() {
  this.subscription?.unsubscribe();
  this.stompClient.deactivate();
  this.isInitialized = false; // 👈 reset ici
  this.userTrackingId = '';
  }

}
