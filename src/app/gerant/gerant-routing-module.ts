import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Gerant } from './gerant';
import { TableauDeBord } from './tableau-de-bord/tableau-de-bord';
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


const routes: Routes = [{ path: '', component: Gerant ,
  children:[
    {path: 'tableau-de-bord', component: TableauDeBord},
    {path: 'mes-etablissements', component: MesEtablissements},
    {path: 'reservations', component: Reservations},
    {path: 'commandes', component: CommandesGerant},
    {path: 'messageries', component: Messageries},
    {path: 'finances', component: Finances},
    {path: 'avis', component: Avis},
    {path: 'parametres', component: Parametres},
    {path: 'ajouter-etablissement', component: AjouterEtablissement},
    {path: 'detail-hotel/:trackingId', component: DetailHotel},
    {path: 'detail-restaurant/:trackingId', component: DetailRestaurant},
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GerantRoutingModule { }
