import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { RegisterUserRequest } from '../../models/RegisterUserRequest';
import { Utilisateur } from '../../models/Utilisateur';
import { LoginResponse } from '../../models/LoginResponse';
import { LoginRequest } from '../../models/LoginRequest';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private apiUrlAuth = this.apiUrl + "auth/"


  constructor(private http: HttpClient) {
  const storedUser = localStorage.getItem('currentUser');
  if (storedUser) {
    this.currentUserSubject.next(JSON.parse(storedUser));
  }
}

  getUsers(): Observable<Utilisateur[]>{
    return this.http.get<Utilisateur[]>(this.apiUrl +"users/");
  }
  
  private currentUserSubject = new BehaviorSubject<Utilisateur | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  setUser(user: Utilisateur) {
  this.currentUserSubject.next(user);
  localStorage.setItem('currentUser', JSON.stringify(user));
}


  register(user: RegisterUserRequest): Observable<Utilisateur> {
    return this.http.post<Utilisateur>(`${this.apiUrlAuth}signup`, user);
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrlAuth}login`, credentials);
  }

  logout(): void {
  localStorage.removeItem('userToken');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('userRole');
  this.currentUserSubject.next(null);
}

  logoutServer(userId: string): Observable<any> {
    return this.http.post(`${this.apiUrlAuth}logout/${userId}`, {});
  }



  getStoredUser(): Utilisateur | null {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
  } 

  getCurrentUser(token: string): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.apiUrl}users/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  getUserRole(): string | null {
    return localStorage.getItem('userRole');
  }

  updateUser(trackingId: string, registerUserRequest: RegisterUserRequest): Observable<Utilisateur>{
    return this.http.put<Utilisateur>(`${this.apiUrl}users/updateUser/${trackingId}`, registerUserRequest)
  }

  getUserByTrackingId(trackingId: string): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.apiUrl}users/${trackingId}`)
  }
}
