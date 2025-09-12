import { Component } from '@angular/core';
import { Utilisateur } from '../../../../models/Utilisateur';
import { environment } from '../../../../../environments/environment.development';
import { PieceIdentiteResponse } from '../../../../models/PieceIdentiteResponse';
import { AuthService } from '../../../../services/auth/auth';
import { ActivatedRoute, Router } from '@angular/router';
import { PieceIdentiteService } from '../../../../services/pieceIdentite/piece-identite';
import { LivreurService } from '../../../../services/livreur/livreur';
import { LivreurResponse } from '../../../../models/LivreurResponse';

@Component({
  selector: 'app-detail-livreur',
  standalone: false,
  templateUrl: './detail-livreur.html',
  styleUrl: './detail-livreur.css'
})
export class DetailLivreur {

  oLivreur : Utilisateur = {} as Utilisateur;
  protected apiUrl = environment.apiUrl;
  protected baseUrl = environment.baseUrl;
  selectedPieceIdentite?: PieceIdentiteResponse;
  oLivreurInfo : LivreurResponse = {} as LivreurResponse;

  constructor(
    private serviceAuth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private pieceIdentiteService  : PieceIdentiteService,
    private livreurService : LivreurService,
  ) {}

  ngOnInit(): void {
    this.projetRecuperation();
  }

  projetRecuperation():void{
    const id = this.route.snapshot.paramMap.get('trackingId');
    if (id) {
      this.serviceAuth.getUserByTrackingId(id).subscribe({
        next: (utilisateur) => {
          this.oLivreur = utilisateur;
          console.log('Utilisateur récupéré :', this.oLivreur);
          this.pieceIdentiteService.getPieceIdentiteByUser(this.oLivreur.trackingId).subscribe({
            next:(pieceIdentite) => {
              this.selectedPieceIdentite = pieceIdentite;
              console.log("Piece d'identite récupéré:", pieceIdentite);
              this.livreurService.getLivreurByTrackingId(this.oLivreur.trackingId).subscribe({
                next:(livreurInfo) => {
                  this.oLivreurInfo = livreurInfo;
                  console.log("Infos sur le livreur récupéres:", this.oLivreurInfo);
                  },
                error: (err) => console.error("Erreur lors de la recuperation des infos sur le livreur :", err)
              }); 
              },
            error: (err) => console.error("Erreur lors de la recuperation de la piece d'identite du porteur de projet :", err)
          });        },
        error: (err) => console.error("Erreur lors de la récupération de l'utilisateur :", err)
      });
    }
  }

}
