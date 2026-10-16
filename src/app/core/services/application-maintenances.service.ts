import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio para la planificación y registro de ventanas de mantenimiento programado en aplicaciones satélites.
 */
@Injectable({
  providedIn: 'root'
})
export class ApplicationMaintenancesService {
  /**
   * @description Constructor del servicio de mantenimientos.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * @description Obtiene el historial y las próximas ventanas de mantenimiento de una aplicación.
   * @param app_uuid UUID de la aplicación satélite.
   * @returns Observable con el listado de mantenimientos.
   */
  public getAppMaintenances(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}application/${app_uuid}/maintenances`);
  }

  /**
   * @description Programa una nueva ventana de mantenimiento para una aplicación.
   * @param app_uuid UUID de la aplicación.
   * @param maintData Datos de la ventana (fechas de inicio/fin, motivo y mensaje público).
   * @returns Observable con el mantenimiento programado.
   */
  public createAppMaintenance(app_uuid: string, maintData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application/${app_uuid}/maintenances`, maintData);
  }
}
