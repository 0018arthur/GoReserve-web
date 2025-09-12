import { Component } from '@angular/core';
import { AuthService } from '../../../../services/auth/auth';
import { ActivatedRoute, Router } from '@angular/router';
import { Utilisateur } from '../../../../models/Utilisateur';

@Component({
  selector: 'app-detail-client',
  standalone: false,
  templateUrl: './detail-client.html',
  styleUrl: './detail-client.css'
})
export class DetailClient {

  oClient : Utilisateur = {} as Utilisateur;

  constructor(
    private serviceAuth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.projetRecuperation();
  }

  projetRecuperation():void{
    const id = this.route.snapshot.paramMap.get('trackingId');
    if (id) {
      this.serviceAuth.getUserByTrackingId(id).subscribe({
        next: (utilisateur) => {
          this.oClient = utilisateur;
          console.log('Utilisateur récupéré :', this.oClient);
        },
        error: (err) => console.error("Erreur lors de la récupération de l'utilisateur :", err)
      });
    }
  }

}
