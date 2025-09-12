import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './login/login';
import { Signup } from './signup/signup';
import { authGuard } from './guards/auth-guard';
import { Error404 } from './error-404/error-404';

const routes: Routes = [
  { path: '', redirectTo: 'goreserve', pathMatch: 'full' },
  { path: 'signup', component: Signup },
  { path: 'login', component: Login },
  
  { path: 'admin', loadChildren: () => import('./admin/admin-module').then(m => m.AdminModule), canActivate: [authGuard] }, 
  { path: 'gerant', loadChildren: () => import('./gerant/gerant-module').then(m => m.GerantModule), canActivate: [authGuard] }, 
  { path: 'goreserve', loadChildren: () => import('./client/client-module').then(m => m.ClientModule), canActivate: [authGuard] }, 
  { path: 'livreur', loadChildren: () => import('./livreur/livreur-module').then(m => m.LivreurModule), canActivate: [authGuard] },
  { path: '404error', component: Error404 },
  { path: '**', redirectTo: '404error', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
