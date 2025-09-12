import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminRoutingModule } from './admin-routing-module';
import { Admin } from './admin';
import { TableauDeBord } from './tableau-de-bord/tableau-de-bord';
import { Sidebar } from './main/sidebar/sidebar';
import { Header } from './main/header/header';
import { Clients } from './GestionDesUtilisateurs/clients/clients';
import { Gerants } from './GestionDesUtilisateurs/gerants/gerants';
import { Livreurs } from './GestionDesUtilisateurs/livreurs/livreurs';
import { DetailClient } from './GestionDesUtilisateurs/clients/detail-client/detail-client';
import { DetailGerant } from './GestionDesUtilisateurs/gerants/detail-gerant/detail-gerant';
import { DetailLivreur } from './GestionDesUtilisateurs/livreurs/detail-livreur/detail-livreur';


@NgModule({
  declarations: [
    Admin,
    TableauDeBord,
    Sidebar,
    Header,
    Clients,
    Gerants,
    Livreurs,
    DetailClient,
    DetailGerant,
    DetailLivreur
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    FormsModule
  ]
})
export class AdminModule { }
