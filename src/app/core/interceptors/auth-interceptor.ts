import { HttpInterceptorFn } from '@angular/common/http';
import { getCookie } from '../utils/cookie-utils';

/**
 * @description Interceptor HTTP funcional que adjunta automáticamente el token JWT de autenticación
 * en todas las solicitudes salientes dirigidas a las APIs del ecosistema ATS.
 *
 * Lee la cookie compartida `ats_token` y, de estar presente, clona la solicitud entrante
 * inyectando la cabecera `Authorization: Bearer <token>`.
 *
 * @param req Solicitud HTTP saliente a ser interceptada.
 * @param next Manejador del siguiente paso en la cadena de interceptores HTTP.
 * @returns Observable del evento HTTP resultante de procesar la petición con cabeceras autorizadas.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = getCookie('ats_token');

  if (token) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedReq);
  }

  return next(req);
};
