import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * @description Guard funcional de Angular que protege el acceso a rutas privadas del backoffice (`/user/**`).
 * Verifica si existe un usuario autenticado activo en el frontend (`AuthService.isLoggedIn()`).
 * Si el usuario no ha iniciado sesión, cancela la navegación y redirige automáticamente hacia `/auth/login`.
 *
 * @param route Instantánea de la ruta activa a la que se intenta acceder.
 * @param state Estado actual de la navegación y árbol de rutas del Router.
 * @returns boolean `true` si la navegación está permitida, `false` si fue denegada y redirigida.
 */
export const authGuard: CanActivateFn = (route, state) => {
  const _authService = inject(AuthService);
  const router = inject(Router);

  if (_authService.isLoggedIn()) {
    return true;
  }

  // Redirigir al login si el usuario no está autenticado
  router.navigate(['/auth/login']);
  return false;
};
