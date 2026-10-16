import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio para la consulta de roles del sistema y niveles de privilegios (RBAC) en ATS.
 */
@Injectable({
  providedIn: 'root'
})
export class RolesService {

  /**
   * @description Constructor del servicio de roles.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Obtiene el listado completo de roles disponibles en la plataforma.
   * @returns Observable con el arreglo de roles.
   */
  public getRoles(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}roles`);
  }
}
