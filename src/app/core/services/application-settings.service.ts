import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa un parámetro o variable de configuración de entorno para una aplicación satélite.
 */
export interface ApplicationSettingInterface {
  /** @description UUID de la aplicación a la que pertenece el parámetro. */
  app_uuid: string;
  /** @description Identificador único universal (UUID) de la configuración. */
  apps_uuid: string;
  /** @description Clave de la variable consumida por el satélite. */
  apps_key: string;
  /** @description Nombre descriptivo del parámetro. */
  apps_parameter: string;
  /** @description Explicación funcional del propósito del parámetro. */
  apps_description: string;
  /** @description Valor configurado del parámetro. */
  apps_value: string;
  /** @description Tipo de dato del valor (ej. string, number, boolean, json). */
  apps_datatype: string;
  /** @description Opciones permitidas en caso de ser un enum o lista desplegable. */
  apps_options: string;
  /** @description Agrupador funcional o categoría del parámetro. */
  apps_group: string;
  /** @description Fecha de creación. */
  apps_createdat: Date;
  /** @description Fecha de última actualización. */
  apps_updatedat: Date;
}

/**
 * @description Servicio para la gestión de variables de entorno y parámetros dinámicos de aplicaciones satélites.
 */
@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsService {
  /**
   * @description Constructor del servicio de configuración de aplicaciones.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * @description Obtiene todas las variables de configuración de una aplicación satélite.
   * @param app_uuid UUID de la aplicación a consultar.
   * @returns Observable con el listado de configuraciones.
   */
  public getApplicationsSettings(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}application/${app_uuid}/settings`);
  }

  /**
   * @description Guarda un nuevo parámetro de configuración para una aplicación.
   * @param payload Objeto con los datos del parámetro.
   * @returns Observable con la configuración registrada.
   */
  public saveApplicationSetting(payload: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application/${payload.app_uuid}/settings`, payload);
  }

  /**
   * @description Actualiza el valor o definición de una configuración existente.
   * @param payload Objeto con app_uuid, apps_uuid y valores modificados.
   * @returns Observable con el resultado de la actualización.
   */
  public updateApplicationSetting(payload: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}application/${payload.app_uuid}/settings/${payload.apps_uuid}`, payload);
  }

  /**
   * @description Ajusta o guarda en lote un conjunto de configuraciones para una aplicación.
   * @param app_uuid UUID de la aplicación.
   * @param settings Arreglo de configuraciones modificadas.
   * @returns Observable con el resultado del ajuste masivo.
   */
  public adjustApplicationSettings(app_uuid: string, settings: any[]): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application/${app_uuid}/settings/adjust`, { settings });
  }
}
