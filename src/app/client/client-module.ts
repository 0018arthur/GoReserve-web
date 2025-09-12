import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ClientRoutingModule } from './client-routing-module';
import { Client } from './client';
import { Accueil } from './accueil/accueil';
import { Header } from './main/header/header';
import { Footer } from './main/footer/footer';
import { ListeHotel } from './liste-hotel/liste-hotel';
import { ListeRestaurant } from './liste-restaurant/liste-restaurant';
import { DevenirPrestataire } from './devenir-prestataire/devenir-prestataire';


@NgModule({
  declarations: [
    Client,
    Accueil,
    Header,
    Footer,
    ListeHotel,
    ListeRestaurant,
    DevenirPrestataire
  ],
  imports: [
    CommonModule,
    ClientRoutingModule,
    FormsModule
  ]
})
export class ClientModule { }
