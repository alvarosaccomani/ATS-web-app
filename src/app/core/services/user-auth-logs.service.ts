import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa un registro de auditoría de autenticación y accesos en el sistema.
 */
export interface UserAuthLogItem {
  /** @description Identificador único universal (UUID) del log de autenticación. */
  usraulo_uuid: string;
  /** @description UUID del usuario involucrado en el evento. */
  usr_uuid: string;
  /** @description UUID de la aplicación o portal donde se intentó el acceso. */
  app_uuid: string;
  /** @description Acción ejecutada: LOGIN_SUCCESS, LOGIN_FAILED, LOGOUT o TOKEN_REFRESH. */
  usraulo_action: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'LOGOUT' | 'TOKEN_REFRESH';
  /** @description Dirección IP pública o de red del cliente que originó la petición. */
  usraulo_ipaddress?: string;
  /** @description Cabecera User-Agent del navegador y sistema operativo del cliente. */
  usraulo_useragent?: string;
  /** @description Motivo o mensaje de error en caso de fallo de autenticación (opcional). */
  usraulo_failurereason?: string;
  /** @description Fecha y hora ISO del suceso. */
  usraulo_createdat: string;
  /** @description Datos del perfil de usuario expandido. */
  user?: any;
  /** @description Datos de la aplicación asociada. */
  application?: any;
}

/**
 * @description Servicio de auditoría encargado de consultar la bitácora de inicios de sesión,
 * intentos fallidos y eventos de seguridad en ATS.
 */
@Injectable({
  providedIn: 'root'
})
export class UserAuthLogsService {

  /**
   * @description Constructor del servicio de logs de autenticación.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Obtiene el historial paginado de logs de autenticación general de la plataforma.
   * @param page Número de página a consultar (opcional).
   * @param perPage Cantidad de elementos por página (opcional).
   * @returns Observable con la respuesta paginada de auditoría.
   */
  public getUserAuthLogs(page?: number, perPage?: number): Observable<any> {
    let url = `${environment.apiUrl}user-auth-logs`;
    if (page && perPage) {
      url += `?page=${page}&perPage=${perPage}`;
    }
    return this.http.get<any>(url);
  }

  /**
   * @description Consulta el historial de accesos de un usuario determinado según su UUID.
   * @param usr_uuid UUID del usuario a auditar.
   * @returns Observable con la bitácora de accesos del usuario.
   */
  public getUserAuthLogsByUserId(usr_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}user-auth-logs/user/${usr_uuid}`);
  }

  /**
   * @description Recupera el detalle completo de un registro de auditoría individual.
   * @param usraulo_uuid UUID del evento de log.
   * @returns Observable con el registro auditado.
   */
  public getDetailUserAuthLog(usraulo_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}user-auth-log/${usraulo_uuid}`);
  }
}
