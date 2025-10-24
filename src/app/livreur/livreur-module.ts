import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LivreurRoutingModule } from './livreur-routing-module';
import { Livreur } from './livreur';
import { Header } from './main/header/header';
import { Footer } from './main/footer/footer';
import { TableauDeBord } from './tableau-de-bord/tableau-de-bord';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Commandes } from './commandes/commandes';
import { Messageries } from './messageries/messageries';
import { Finances } from './finances/finances';
import { Parametres } from './parametres/parametres';


@NgModule({
  declarations: [
    Livreur,
    Header,
    Footer,
    TableauDeBord,
    Commandes,
    Messageries,
    Finances,
    Parametres
  ],
  imports: [
    CommonModule,
    LivreurRoutingModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class LivreurModule { }
