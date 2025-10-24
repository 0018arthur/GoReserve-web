import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Livreur } from './livreur';
import { TableauDeBord } from './tableau-de-bord/tableau-de-bord';
import { Commandes } from './commandes/commandes';
import { Messageries } from './messageries/messageries';
import { Finances } from './finances/finances';
import { Parametres } from './parametres/parametres';

const routes: Routes = [{ path: '', component: Livreur ,
  children:[
    {path: 'tableau-de-bord', component: TableauDeBord},
    {path: 'commandes', component: Commandes},
    {path: 'messageries', component: Messageries},
    {path: 'finances', component: Finances},
    {path: 'parametres', component: Parametres},
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LivreurRoutingModule { }
