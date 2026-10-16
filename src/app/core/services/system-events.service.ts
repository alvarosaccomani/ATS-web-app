import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa un evento operativo o suceso de auditoría interna emitido por el sistema.
 */
export interface SystemEventItem {
  /** @description Identificador único universal (UUID) del evento de sistema. */
  sysev_uuid: string;
  /** @description UUID del usuario que disparó la acción o null si fue un proceso desatendido. */
  usr_uuid: string | null;
  /** @description Verbo o acción ejecutada (ej. CREATE, UPDATE, DELETE, PROVISION). */
  sysev_action: string;
  /** @description Tipo de entidad afectada (ej. COMPANY, APPLICATION, SUBSCRIPTION). */
  sysev_entitytype: string;
  /** @description UUID de la entidad sobre la cual se ejecutó la acción. */
  sysev_entityuuid: string;
  /** @description Detalle en texto o JSON serializado con los datos de la operación. */
  sysev_details: string | null;
  /** @description Dirección IP de origen de la solicitud. */
  sysev_ipaddress: string | null;
  /** @description Identificación User-Agent del cliente emisor. */
  sysev_useragent: string | null;
  /** @description Fecha y hora ISO del registro del evento. */
  sysev_createdat: string;
  /** @description Objeto expandido con los datos del usuario actor. */
  user?: any;
}

/**
 * @description Servicio para la consulta y monitoreo de la bitácora de eventos internos del sistema.
 */
@Injectable({
  providedIn: 'root'
})
export class SystemEventsService {

  /**
   * @description Constructor del servicio de eventos del sistema.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Recupera la lista paginada de eventos del sistema registrados.
   * @param page Número de página a consultar (opcional).
   * @param perPage Cantidad de eventos por página (opcional).
   * @returns Observable con la respuesta paginada de eventos.
   */
  public getSystemEvents(page?: number, perPage?: number): Observable<any> {
    let url = `${environment.apiUrl}system-events`;
    if (page && perPage) {
      url += `?page=${page}&perPage=${perPage}`;
    }
    return this.http.get<any>(url);
  }
}
