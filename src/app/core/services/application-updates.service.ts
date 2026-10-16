import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio para gestionar la bitácora de actualizaciones y despliegues (releases) de aplicaciones satélites.
 */
@Injectable({
  providedIn: 'root'
})
export class ApplicationUpdatesService {
  /**
   * @description Constructor del servicio de actualizaciones.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * @description Consulta el historial de versiones y actualizaciones publicadas para una aplicación.
   * @param app_uuid UUID de la aplicación.
   * @returns Observable con el listado de actualizaciones.
   */
  public getAppUpdates(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}application/${app_uuid}/updates`);
  }

  /**
   * @description Registra una nueva actualización o versión en el historial de la aplicación.
   * @param app_uuid UUID de la aplicación.
   * @param updateData Información de la actualización (versión, notas de release, fecha).
   * @returns Observable con la actualización registrada.
   */
  public createAppUpdate(app_uuid: string, updateData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application/${app_uuid}/updates`, updateData);
  }
}
