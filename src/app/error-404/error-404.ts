import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth/auth';
import { Utilisateur } from '../models/Utilisateur';

@Component({
  selector: 'app-error-404',
  standalone: false,
  templateUrl: './error-404.html',
  styleUrl: './error-404.css'
})
export class Error404 {

  oUtilisateur: Utilisateur = {} as Utilisateur;
  trackingIdUser:string="";

  constructor(private router: Router, private serviceAuth:AuthService) {}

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

  retourAccueil() {
    if(this.oUtilisateur.role == "CLIENT"){
      this.router.navigate(['/goreserve']);
    }
    if(this.oUtilisateur.role == "GERANT"){
      this.router.navigate(['/gerant/tableau-de-bord']);
    }
    if(this.oUtilisateur.role == "ADMIN"){
      this.router.navigate(['/admin/tableau-de-bord']);
    }
    
  }
}
