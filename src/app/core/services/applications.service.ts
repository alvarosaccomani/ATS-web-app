import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa la entidad de una Aplicación Satélite registrada en el ecosistema ATS.
 */
export interface ApplicationItem {
  /** @description Identificador único universal (UUID) de la aplicación. */
  app_uuid: string;
  /** @description Código mnemónico único de la aplicación (ej. ERP, CRM, LOGIS). */
  app_cod: string;
  /** @description Nombre comercial descriptivo de la aplicación. */
  app_name: string;
  /** @description UUID del tipo de aplicación correspondiente en el catálogo. */
  tapp_uuid: string;
  /** @description Descripción funcional de las capacidades y módulos de la aplicación. */
  app_description: string;
  /** @description Nombre o cadena de conexión a la base de datos remota del satélite. */
  app_dbname: string;
  /** @description URL base donde se encuentra desplegado el frontend o microservicio satélite. */
  app_url: string;
  /** @description Determina si la aplicación tiene visibilidad de acceso predeterminado. */
  app_hasaccess: boolean;
  /** @description Indica si la aplicación está habilitada activamente en la plataforma. */
  app_active: boolean;
  /** @description Tipos de suscriptores autorizados para contratar la app (ej. COMPANY, USER). */
  app_allowedsubscribertypes?: string;
}

/**
 * @description Servicio encargado de la administración del catálogo de Aplicaciones Satélites
 * (alta, baja, modificación y consulta) en el hub central de ATS.
 */
@Injectable({
  providedIn: 'root'
})
export class ApplicationsService {

  /**
   * @description Constructor del servicio de aplicaciones.
   * @param http Cliente HTTP de Angular para llamadas REST a la API de ATS.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Obtiene el listado completo de aplicaciones satélites registradas en el ecosistema.
   * @returns Observable con el arreglo de aplicaciones disponibles.
   */
  public getApplications(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}applications`);
  }

  /**
   * @description Consulta la información detallada de una aplicación según su UUID.
   * @param app_uuid Identificador único de la aplicación.
   * @returns Observable con la entidad de la aplicación consultada.
   */
  public getApplicationById(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}application/${app_uuid}`);
  }

  /**
   * @description Registra una nueva aplicación satélite en el catálogo general.
   * @param appData Datos de la aplicación a registrar (código, nombre, URL, base de datos, etc.).
   * @returns Observable con la respuesta de la creación en la API.
   */
  public saveApplication(appData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application`, appData);
  }

  /**
   * @description Actualiza los parámetros y configuraciones de una aplicación satélite existente.
   * @param app_uuid UUID de la aplicación a modificar.
   * @param appData Conjunto de datos modificados de la aplicación.
   * @returns Observable con el resultado de la actualización.
   */
  public updateApplication(app_uuid: string, appData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}application/${app_uuid}`, appData);
  }

  /**
   * @description Elimina una aplicación satélite del catálogo de ATS.
   * @param app_uuid UUID de la aplicación a dar de baja.
   * @returns Observable con la confirmación de eliminación.
   */
  public deleteApplication(app_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}application/${app_uuid}`);
  }
}
