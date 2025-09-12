import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LivreurRoutingModule } from './livreur-routing-module';
import { Livreur } from './livreur';


@NgModule({
  declarations: [
    Livreur
  ],
  imports: [
    CommonModule,
    LivreurRoutingModule
  ]
})
export class LivreurModule { }
