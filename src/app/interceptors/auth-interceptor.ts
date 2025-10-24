import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('userToken');

  if (req.url.includes('/auth/login') || req.url.includes('/auth/signup')) {
    console.log("Intercepteur ignoré pour :", req.url);
    return next(req);
  }

  if (token) {
    console.log(" Ajout du token dans l'en-tête pour :", req.url);
    console.log("Token utilisé :", token.substring(0, 20) + "...");

    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(cloned);
  } else {
    console.log("Aucun token trouvé pour :", req.url);
  }

  return next(req);
};