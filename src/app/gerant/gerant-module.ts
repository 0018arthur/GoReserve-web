import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { GerantRoutingModule } from './gerant-routing-module';
import { Gerant } from './gerant';
import { TableauDeBord } from './tableau-de-bord/tableau-de-bord';
import { Header } from './main/header/header';
import { Footer } from './main/footer/footer';
import { MesEtablissements } from './mes-etablissements/mes-etablissements';
import { Reservations } from './reservations/reservations';
import { Parametres } from './parametres/parametres';
import { Avis } from './avis/avis';
import { Finances } from './finances/finances';
import { Messageries } from './messageries/messageries';
import { AjouterEtablissement } from './mes-etablissements/ajouter-etablissement/ajouter-etablissement';
import { DetailHotel } from './mes-etablissements/detail-hotel/detail-hotel';
import { DetailRestaurant } from './mes-etablissements/detail-restaurant/detail-restaurant';
import { CommandesGerant } from './commandes/commandes';


@NgModule({
  declarations: [
    Gerant,
    TableauDeBord,
    Header,
    Footer,
    MesEtablissements,
    Reservations,
    CommandesGerant,
    Parametres,
    Avis,
    Finances,
    Messageries,
    AjouterEtablissement,
    DetailHotel,
    DetailRestaurant
  ],
  imports: [
    CommonModule,
    GerantRoutingModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class GerantModule { }
