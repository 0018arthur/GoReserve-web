import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {AuthService} from '../services/auth/auth';
import {LoginRequest} from '../models/LoginRequest';
import { LoginResponse } from '../models/LoginResponse';


@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css'
})


export class Login implements OnInit{
    oLoginRequest = {} as LoginRequest;
    oLoginResponse: LoginResponse = {} as LoginResponse;
    showPassword: boolean = false;

    constructor( private router: Router, private serviceAuth: AuthService) {}

    ngOnInit() {

    }
    
  
    LoginUser() {
      this.serviceAuth.login(this.oLoginRequest).subscribe({
        next: (utilisateur) => {
          this.oLoginResponse = utilisateur;
          localStorage.setItem('userToken', this.oLoginResponse.token);
          console.log("Token enregistré :", this.oLoginResponse.token);
          console.log(this.oLoginResponse);

          this.serviceAuth.getCurrentUser(this.oLoginResponse.token).subscribe({
            next: (user) => {
              console.log("Utilisateur connecté :", user);
              localStorage.setItem('currentUser', JSON.stringify(user));
              localStorage.setItem('userRole', user.role);
              this.serviceAuth.setUser(user);
              console.log("Utilisateur enregistré dans le localStorage !");

              if (user.role === "CLIENT") {
                this.router.navigate(['/goreserve']);
              } 
              else if (user.role === "LIVREUR") {
                this.router.navigate(['livreur/tableau-de-bord']);
              } 
              else if (user.role === "GERANT") {
                this.router.navigate(['gerant/tableau-de-bord']);
              } 
              else if(user.role === "ADMIN"){
                this.router.navigate(['/admin/tableau-de-bord']);
              }
              else {
                this.router.navigate(['/goreserve']);
              }
            },
            error: (error) => {
              console.log("Erreur récupération utilisateur", error);
            }
          });

          alert("Connecté avec succès !");

        },
        error: (error) => {
          console.log(error);
          alert("Une erreur s'est produite. Veuillez réessayer !");
        },
        complete: () => {
          console.log("Login terminé.");
        }
      });
    }

    togglePassword(): void {
      this.showPassword = !this.showPassword;
    }

}



