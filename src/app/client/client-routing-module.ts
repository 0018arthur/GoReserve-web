import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Client } from './client';
import { Accueil } from './accueil/accueil';
import { ListeHotel } from './liste-hotel/liste-hotel';
import { ListeRestaurant } from './liste-restaurant/liste-restaurant';
import { DevenirPrestataire } from './devenir-prestataire/devenir-prestataire';

const routes: Routes = [
  { path: '', component: Client,
    children:[
      {path: '', component: Accueil},
      {path: 'liste-hotel', component: ListeHotel},
      {path: 'liste-restaurant', component: ListeRestaurant},
      {path: 'devenir-prestataire', component: DevenirPrestataire},
    ]
   }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientRoutingModule { }
