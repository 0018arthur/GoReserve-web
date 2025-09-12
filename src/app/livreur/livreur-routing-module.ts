import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Livreur } from './livreur';

const routes: Routes = [{ path: '', component: Livreur }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LivreurRoutingModule { }
