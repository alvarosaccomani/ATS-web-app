import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio para asignar y administrar usuarios técnicos y roles responsables de aplicaciones satélites.
 */
@Injectable({
  providedIn: 'root'
})
export class ApplicationResponsiblesService {
  /**
   * @description Constructor del servicio de responsables de aplicaciones.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * @description Consulta la lista de usuarios asignados como responsables de una aplicación.
   * @param app_uuid UUID de la aplicación.
   * @returns Observable con los responsables asignados.
   */
  public getResponsibles(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}application/${app_uuid}/responsibles`);
  }

  /**
   * @description Asigna a un usuario como responsable de una aplicación con un rol determinado.
   * @param app_uuid UUID de la aplicación.
   * @param usr_uuid UUID del usuario.
   * @param rol_uuid UUID del rol asignado.
   * @returns Observable con la asignación creada.
   */
  public assignResponsible(app_uuid: string, usr_uuid: string, rol_uuid: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}application/${app_uuid}/responsibles`, { usr_uuid, rol_uuid });
  }

  /**
   * @description Revoca la responsabilidad técnica de un usuario sobre una aplicación.
   * @param appres_uuid UUID del registro de asignación a eliminar.
   * @returns Observable con la confirmación de revocación.
   */
  public removeResponsible(appres_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}application/responsibles/${appres_uuid}`);
  }
}
