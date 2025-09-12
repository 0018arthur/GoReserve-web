import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {AuthService} from '../services/auth/auth';
import {RegisterUserRequest} from '../models/RegisterUserRequest';
import {Utilisateur} from '../models/Utilisateur';


@Component({
  selector: 'app-signup',
  standalone: false,
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
  oRegisterUserRequest: RegisterUserRequest = {} as RegisterUserRequest;
  oUtilisateur: Utilisateur = {} as Utilisateur;
  confirmPassword: string = '';
  passwordMismatch: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(private serviceAuth: AuthService, private router: Router) {}

  registerUser(){
    // Vérifier la correspondance des mots de passe avant l'appel API
    if (this.oRegisterUserRequest.password !== this.confirmPassword) {
      this.passwordMismatch = true;
      return;
    }
    this.passwordMismatch = false;

    this.serviceAuth.register(this.oRegisterUserRequest).subscribe(
        utilisateur => {
          this.oUtilisateur = utilisateur;
          console.log(this.oUtilisateur);
          alert("Utilisateur enrégistrer avec succès !");
          this.router.navigate(['/login']);
        },
        error => {
          console.log(error);
        },
        () => {

        }
      )
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
}
