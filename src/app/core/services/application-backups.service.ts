import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio para gestionar copias de seguridad (backups) y restauración de bases de datos satélites.
 */
@Injectable({
  providedIn: 'root'
})
export class ApplicationBackupsService {
  /**
   * @description Constructor del servicio de respaldos.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * @description Obtiene el historial de backups generados para una aplicación satélite.
   * @param app_uuid UUID de la aplicación.
   * @returns Observable con el listado de respaldos.
   */
  public getAppBackups(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}application/${app_uuid}/backups`);
  }

  /**
   * @description Dispara la generación de un nuevo backup para la aplicación especificada.
   * @param app_uuid UUID de la aplicación.
   * @param backupData Parámetros del respaldo (tipo, descripción).
   * @returns Observable con la confirmación de inicio del backup.
   */
  public createAppBackup(app_uuid: string, backupData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application/${app_uuid}/backups`, backupData);
  }
}
