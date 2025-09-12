import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Admin } from './admin';
import { TableauDeBord } from './tableau-de-bord/tableau-de-bord';
import { Clients } from './GestionDesUtilisateurs/clients/clients';
import { Gerants } from './GestionDesUtilisateurs/gerants/gerants';
import { Livreurs } from './GestionDesUtilisateurs/livreurs/livreurs';
import { DetailClient } from './GestionDesUtilisateurs/clients/detail-client/detail-client';
import { DetailGerant } from './GestionDesUtilisateurs/gerants/detail-gerant/detail-gerant';
import { DetailLivreur } from './GestionDesUtilisateurs/livreurs/detail-livreur/detail-livreur';


const routes: Routes = [
  { path: '', component: Admin,
    children:[
      {path: 'tableau-de-bord', component: TableauDeBord},
      {path: 'gestion-des-utilisateurs/clients', component: Clients},
      {path: 'gestion-des-utilisateurs/gerants', component: Gerants},
      {path: 'gestion-des-utilisateurs/livreurs', component: Livreurs},
      {path: 'gestion-des-utilisateurs/clients/detail/:trackingId', component: DetailClient},
      {path: 'gestion-des-utilisateurs/gerants/detail/:trackingId', component: DetailGerant},
      {path: 'gestion-des-utilisateurs/livreurs/detail/:trackingId', component: DetailLivreur},
    ]
   }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
