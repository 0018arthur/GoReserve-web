import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Client } from './client';
import { Accueil } from './accueil/accueil';
import { ListeHotel } from './liste-hotel/liste-hotel';
import { ListeRestaurant } from './liste-restaurant/liste-restaurant';
import { DevenirPrestataire } from './devenir-prestataire/devenir-prestataire';
import { DetailHotel } from './detail-hotel/detail-hotel';
import { DetailRestaurant } from './detail-restaurant/detail-restaurant';
import { MesReservations } from './mes-reservations/mes-reservations';
import { Panier } from './panier/panier';
import { Commander } from './commander/commander';
import { MesCommandes } from './mes-commandes/mes-commandes';

const routes: Routes = [
  { path: '', component: Client,
    children:[
      {path: '', component: Accueil},
      {path: 'liste-hotel', component: ListeHotel},
      {path: 'liste-restaurant', component: ListeRestaurant},
      {path: 'devenir-prestataire', component: DevenirPrestataire},
      {path: 'detail-hotel/:trackingId', component: DetailHotel},
      {path: 'detail-restaurant/:trackingId', component: DetailRestaurant},
      {path: 'mes-reservations', component: MesReservations},
      {path: 'panier', component: Panier},
      {path: 'commander', component: Commander},
      {path: 'mes-commandes', component: MesCommandes},
    ]
   }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientRoutingModule { }
