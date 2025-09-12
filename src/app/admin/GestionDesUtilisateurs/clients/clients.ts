import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth/auth';
import { Utilisateur } from '../../../models/Utilisateur';

@Component({
  selector: 'app-clients',
  standalone: false,
  templateUrl: './clients.html',
  styleUrl: './clients.css'
})
export class Clients {

  oClients: Utilisateur[] = [];
  oUtilisateurs: Utilisateur[] = [];

  constructor(private serviceAuth: AuthService) { }

  ngOnInit(): void {
    this.recupererTousLesClients();
  }

  recupererTousLesClients() : void{
    this.serviceAuth.getUsers().subscribe({
      next: (clients) => {
          console.log("Clients récupérés avec succès : ",  clients);
          this.oUtilisateurs = clients;
          this.oClients =  this.oUtilisateurs.filter(p => p.typeDeDemande === 'AUCUN');
      },
      error :(error) => {
        console.log("Erreur récupération des clients", error);
      }
    })
  }

}
