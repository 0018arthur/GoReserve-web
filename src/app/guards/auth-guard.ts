import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('userToken');

  if (token) {
    return true;
  } else {
    router.navigate(['/login']);
    alert("Veuillez vous connecter avant d'acceder aux autres contenus");
    return false;
  }
  
};
