import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ClientRoutingModule } from './client-routing-module';
import { Client } from './client';
import { Accueil } from './accueil/accueil';
import { Header } from './main/header/header';
import { Footer } from './main/footer/footer';
import { ListeHotel } from './liste-hotel/liste-hotel';
import { ListeRestaurant } from './liste-restaurant/liste-restaurant';
import { DevenirPrestataire } from './devenir-prestataire/devenir-prestataire';
import { DetailHotel } from './detail-hotel/detail-hotel';
import { DetailRestaurant } from './detail-restaurant/detail-restaurant';
import { MesReservations } from './mes-reservations/mes-reservations';
import { Panier } from './panier/panier';
import { Commander } from './commander/commander';
import { MesCommandes } from './mes-commandes/mes-commandes';


@NgModule({
  declarations: [
    Client,
    Accueil,
    Header,
    Footer,
    ListeHotel,
    ListeRestaurant,
    DevenirPrestataire,
    DetailHotel,
    DetailRestaurant,
    MesReservations,
    Panier,
    Commander,
    MesCommandes
  ],
  imports: [
    CommonModule,
    ClientRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class ClientModule { }
