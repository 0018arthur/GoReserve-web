import { Component } from '@angular/core';
import { AuthService } from '../../../../services/auth/auth';
import { Utilisateur } from '../../../../models/Utilisateur';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../../environments/environment.development';
import { PieceIdentiteResponse } from '../../../../models/PieceIdentiteResponse';
import { PieceIdentiteService } from '../../../../services/pieceIdentite/piece-identite';

@Component({
  selector: 'app-detail-gerant',
  standalone: false,
  templateUrl: './detail-gerant.html',
  styleUrl: './detail-gerant.css'
})
export class DetailGerant {

  oGerant : Utilisateur = {} as Utilisateur;
  protected apiUrl = environment.apiUrl;
  protected baseUrl = environment.baseUrl;
  selectedPieceIdentite?: PieceIdentiteResponse;

  constructor(
    private serviceAuth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private pieceIdentiteService  : PieceIdentiteService,
  ) {}

  ngOnInit(): void {
    this.projetRecuperation();
  }

  projetRecuperation():void{
    const id = this.route.snapshot.paramMap.get('trackingId');
    if (id) {
      this.serviceAuth.getUserByTrackingId(id).subscribe({
        next: (utilisateur) => {
          this.oGerant = utilisateur;
          console.log('Utilisateur récupéré :', this.oGerant);
          this.pieceIdentiteService.getPieceIdentiteByUser(this.oGerant.trackingId).subscribe({
            next:(pieceIdentite) => {
              this.selectedPieceIdentite = pieceIdentite;
              console.log("Piece d'identite récupéré:", pieceIdentite);
              },
            error: (err) => console.error("Erreur lors de la recuperation de la piece d'identite du porteur de projet :", err)
          });        },
        error: (err) => console.error("Erreur lors de la récupération de l'utilisateur :", err)
      });
    }
  }

}
