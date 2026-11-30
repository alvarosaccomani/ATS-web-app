import { Injectable, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { getCookie, setCookie, deleteCookie, getSharedDomain } from '../utils/cookie-utils';

/**
 * @description Representa la sesión del usuario autenticado en memoria y cookies compartidas.
 */
export interface UserSession {
  /** @description UUID único del usuario autenticado. */
  usr_uuid: string;
  /** @description Correo electrónico institucional o personal del usuario. */
  usr_email: string;
  /** @description Nombre de pila del usuario. */
  usr_name: string;
  /** @description Apellido o nombre de familia del usuario. */
  usr_surname: string;
  /** @description Bandera booleana que indica si el usuario posee privilegios de Administrador de Sistema (Sysadmin). */
  usr_sysadmin: boolean;
}

/**
 * @description Servicio central de autenticación y seguridad de ATS.
 * Administra el inicio y cierre de sesión, cookies compartidas entre subdominios,
 * reactividad con Angular Signals y el ciclo de vida de tokens Single Sign-On (SSO).
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  /**
   * @description WritableSignal reactiva que expone el usuario actualmente autenticado en el frontend.
   */
  public currentUser: WritableSignal<UserSession | null> = signal<UserSession | null>(null);

  /**
   * @description Inicializa el servicio cargando la sesión activa almacenada previamente en cookies.
   * @param http Cliente HTTP para comunicación con los endpoints de autenticación.
   */
  constructor(private http: HttpClient) {
    this.loadSessionFromStorage();
  }

  /**
   * @description Autentica al usuario en el sistema con credenciales de usuario/email y contraseña.
   * Almacena el token JWT y el perfil de sesión en cookies compartidas por 7 días.
   * @param credentials Objeto con usr_user y usr_password.
   * @returns Observable con la respuesta del login y tokens generados.
   */
  public login(credentials: { usr_user: string; usr_password: string }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}login`, credentials).pipe(
      tap(response => {
        if (response.success && response.data) {
          const user = response.data.user || response.data;
          const token = response.data.token;
          const domain = getSharedDomain();
          
          if (token) {
            setCookie('ats_token', token, 7, domain);
          }
          
          const sessionUser: UserSession = {
            usr_uuid: user.usr_uuid,
            usr_email: user.usr_email,
            usr_name: user.usr_name,
            usr_surname: user.usr_surname,
            usr_sysadmin: !!user.usr_sysadmin
          };
          
          setCookie('ats_user', encodeURIComponent(JSON.stringify(sessionUser)), 7, domain);
          this.currentUser.set(sessionUser);
        }
      })
    );
  }

  /**
   * @description Registra un nuevo usuario en la base de datos central de ATS.
   * @param userData Información del formulario de registro de usuario.
   * @returns Observable con el estado de la creación de cuenta.
   */
  public register(userData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}register`, { ...userData, app_cod: 'Central' });
  }

  /**
   * @description Comprueba de forma asíncrona si un apodo o nombre de usuario (nick) ya se encuentra registrado.
   * @param usr_nick Apodo a validar en el backend.
   * @returns Observable con indicador de existencia.
   */
  public checkNickExist(usr_nick: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}user-nick-exist`, { usr_nick });
  }

  /**
   * @description Comprueba en tiempo real si una dirección de correo electrónico ya está en uso.
   * @param usr_email Email a consultar.
   * @returns Observable con el estado de disponibilidad del email.
   */
  public checkEmailExist(usr_email: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}user-email-exist`, { usr_email });
  }

  /**
   * @description Procesa el token de activación de cuenta enviado por correo electrónico.
   * @param token Token de confirmación alfanumérico.
   * @returns Observable con el resultado de la activación.
   */
  public confirmAccount(token: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}confirm-account`, { token });
  }

  /**
   * @description Inicia la solicitud de recuperación de clave enviando un enlace temporal al correo del usuario.
   * @param usr_email Correo electrónico del usuario solicitante.
   * @returns Observable con la confirmación de despacho del correo.
   */
  public forgotPassword(usr_email: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}forgot-password`, { usr_email, app_cod: 'Central' });
  }

  /**
   * @description Establece una nueva contraseña utilizando el token firmado de recuperación.
   * @param token Token de reseteo recibido en el enlace.
   * @param newPassword Nueva contraseña cumpliendo requisitos de complejidad.
   * @returns Observable con el resultado del cambio de contraseña.
   */
  public resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}reset-password`, { token, newPassword });
  }

  /**
   * @description Cierra la sesión activa del usuario, eliminando cookies compartidas y limpiando el Signal de usuario.
   * @returns void
   */
  public logout(): void {
    const domain = getSharedDomain();
    deleteCookie('ats_token', domain);
    deleteCookie('ats_user', domain);
    localStorage.removeItem('ats_active_company');
    this.currentUser.set(null);
  }

  /**
   * @description Obtiene los parámetros de configuración de una app satélite necesarios para la federación SSO.
   * @param app_cod Código de la aplicación satélite.
   * @returns Observable con la configuración de la app.
   */
  public getAppConfig(app_cod: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}auth/sso/config/${app_cod}`);
  }

  /**
   * @description Genera un token JWT de Single Sign-On (SSO) de corta duración para autenticarse en una app satélite.
   * @param app_uuid UUID de la aplicación satélite destino.
   * @returns Observable con el token SSO generado.
   */
  public getSSOToken(app_uuid: string, cmp_uuid?: string): Observable<any> {
    const payload: any = { app_uuid };
    if (cmp_uuid) {
      payload.cmp_uuid = cmp_uuid;
    }
    return this.http.post<any>(`${environment.apiUrl}auth/sso/token`, payload);
  }

  /**
   * @description Valida un token SSO recibido desde un satélite y establece la sesión si es auténtico.
   * @param ssoToken Token firmado a verificar.
   * @returns Observable con los datos del usuario verificado.
   */
  public verifySSOToken(ssoToken: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}auth/sso/verify`, { sso_token: ssoToken }).pipe(
      tap(response => {
        if (response.success && response.data) {
          const user = response.data.user;
          const token = response.data.token;
          const domain = getSharedDomain();
          
          if (token) {
            setCookie('ats_token', token, 7, domain);
          }
          
          const sessionUser: UserSession = {
            usr_uuid: user.usr_uuid,
            usr_email: user.usr_email,
            usr_name: user.usr_name,
            usr_surname: user.usr_surname,
            usr_sysadmin: !!user.usr_sysadmin
          };
          
          setCookie('ats_user', encodeURIComponent(JSON.stringify(sessionUser)), 7, domain);
          this.currentUser.set(sessionUser);
        }
      })
    );
  }

  /**
   * @description Comprueba si existe un usuario autenticado activo en el frontend.
   * @returns boolean true si el usuario está autenticado, false en caso contrario.
   */
  public isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  /**
   * @description Rehidrata el estado de sesión desde la cookie 'ats_user' al cargar la aplicación.
   * @private
   */
  private loadSessionFromStorage(): void {
    const userCookie = getCookie('ats_user');
    if (userCookie) {
      try {
        const user = JSON.parse(decodeURIComponent(userCookie));
        this.currentUser.set(user);
      } catch (e) {
        this.logout();
      }
    }
  }
}
