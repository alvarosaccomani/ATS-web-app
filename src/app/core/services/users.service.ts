import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio de administración de cuentas de usuario en el hub central de ATS.
 * Gestiona el ciclo de vida de identidades, perfiles, modificaciones de estado y bajas.
 */
@Injectable({
  providedIn: 'root'
})
export class UsersService {

  /**
   * @description Constructor del servicio de gestión de usuarios.
   * @param http Cliente HTTP para comunicación REST con la API de ATS.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Consulta la lista de usuarios con soporte para filtros textuales y paginación.
   * @param filter Filtro de búsqueda opcional por nombre o email.
   * @param page Número de página actual.
   * @param perPage Cantidad de registros por página.
   * @returns Observable con el listado de usuarios.
   */
  public getUsers(filter?: string, page?: number, perPage?: number): Observable<any> {
    let url = `${environment.apiUrl}users`;
    if (filter) url += `/${filter}`;
    if (page && perPage) url += `/${page}/${perPage}`;
    return this.http.get<any>(url);
  }

  /**
   * @description Obtiene el perfil completo de un usuario específico según su UUID.
   * @param usr_uuid Identificador único universal del usuario.
   * @returns Observable con la entidad del usuario.
   */
  public getUserById(usr_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}user/${usr_uuid}`);
  }

  /**
   * @description Registra un nuevo usuario en la base de datos central.
   * @param userData Datos del formulario de alta de usuario.
   * @returns Observable con la respuesta de creación.
   */
  public saveUser(userData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}user`, userData);
  }

  /**
   * @description Actualiza el perfil o los privilegios de un usuario existente.
   * @param usr_uuid UUID del usuario a actualizar.
   * @param userData Datos actualizados del usuario.
   * @returns Observable con el resultado de la actualización.
   */
  public updateUser(usr_uuid: string, userData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}user/${usr_uuid}`, userData);
  }

  /**
   * @description Elimina o deshabilita la cuenta de un usuario en el sistema.
   * @param usr_uuid UUID del usuario a eliminar.
   * @returns Observable con la confirmación de eliminación.
   */
  public deleteUser(usr_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}user/${usr_uuid}`);
  }

  /**
   * @description Obtiene la matriz completa de usuarios del ecosistema ATS y su estado de suscripción y presencia en cada satélite.
   * @returns Observable con la colección de aplicaciones satélite y usuarios con su matriz cruzada.
   */
  public getUsersSatellitesMatrix(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}users-satellites-matrix`);
  }

  /**
   * @description Escanea en vivo las APIs de los satélites para comprobar si el usuario existe físicamente en sus bases remotas.
   * @param usr_uuid UUID del usuario a comprobar.
   * @returns Observable con el estado de presencia remota en cada satélite.
   */
  public verifyUserSatellitesPresence(usr_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}users/${usr_uuid}/verify-satellites`);
  }

  /**
   * @description Blanquea o restablece la contraseña de un usuario como Sysadmin.
   * @param usr_uuid UUID del usuario a blanquear.
   * @param newPassword Nueva contraseña asignada.
   * @returns Observable con la respuesta del servidor.
   */
  public resetUserPassword(usr_uuid: string, newPassword: string): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}users/${usr_uuid}/reset-password`, { newPassword });
  }
}
