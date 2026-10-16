import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa la entidad de una Empresa (Tenant) dentro del ecosistema ATS.
 */
export interface CompanyItem {
  /** @description Identificador único universal (UUID) de la empresa. */
  cmp_uuid: string;
  /** @description Código mnemónico o sigla única de la empresa (ej. ACME, LOGIS). */
  cmp_cod: string;
  /** @description Razón social o denominación comercial de la empresa. */
  cmp_name: string;
  /** @description CUIT o clave de identificación tributaria fiscal (opcional). */
  cmp_cuit?: string;
  /** @description Domicilio legal o físico de la empresa (opcional). */
  cmp_address?: string;
  /** @description Número de teléfono o central de contacto (opcional). */
  cmp_phone?: string;
  /** @description Correo electrónico institucional de contacto (opcional). */
  cmp_email?: string;
  /** @description Breve descripción de la actividad o rubro comercial (opcional). */
  cmp_description?: string;
  /** @description URL o referencia de la imagen/logotipo de la empresa (opcional). */
  cmp_image?: string;
  /** @description Indica si la empresa se encuentra activa y habilitada operativamente. */
  cmp_active?: boolean;
}

/**
 * @description Representa el vínculo de membresía y rol entre un usuario y una empresa (Tenant).
 */
export interface UserCompanyRelationItem {
  /** @description Identificador único universal (UUID) de la relación usuario-empresa. */
  usrcmp_uuid: string;
  /** @description UUID del usuario vinculado. */
  usr_uuid: string;
  /** @description UUID de la empresa a la que pertenece el usuario. */
  cmp_uuid: string;
  /** @description Rol asignado en la empresa: OWNER, ADMIN, MEMBER o AUDITOR. */
  usrcmp_role: string;
  /** @description Estado de la membresía: true si está activa, false si está suspendida. */
  usrcmp_active: boolean;
  /** @description Objeto expandido con los datos de la empresa vinculada (opcional). */
  company?: CompanyItem;
}

/**
 * @description Servicio centralizado para la gestión de Empresas (Tenants), relaciones de membresía
 * de usuarios y descubrimiento/sincronización de entidades desde aplicaciones satélites.
 */
@Injectable({
  providedIn: 'root'
})
export class CompaniesService {

  /**
   * @description Signal reactivo de Angular que almacena la empresa activa (Tenant seleccionado).
   * Los componentes suscriptores reaccionan automáticamente a los cambios de tenant.
   */
  public activeCompany = signal<CompanyItem | null>(null);

  /**
   * @description Inicializa el servicio cargando la empresa activa almacenada en almacenamiento local.
   * @param http Cliente HTTP de Angular para llamadas REST a la API de ATS.
   */
  constructor(
    private http: HttpClient
  ) {
    this.initActiveCompany();
  }

  /**
   * @description Recupera la empresa activa persistida en localStorage al iniciar la aplicación.
   * @private
   */
  private initActiveCompany(): void {
    const saved = localStorage.getItem('ats_active_company');
    if (saved) {
      try {
        this.activeCompany.set(JSON.parse(saved));
      } catch {
        this.activeCompany.set(null);
      }
    }
  }

  /**
   * @description Establece la empresa activa en memoria (Signal) y la persiste en localStorage.
   * @param company Objeto de la empresa seleccionada o null para limpiar la selección.
   * @returns void
   */
  public setActiveCompany(company: CompanyItem | null): void {
    this.activeCompany.set(company);
    if (company) {
      localStorage.setItem('ats_active_company', JSON.stringify(company));
    } else {
      localStorage.removeItem('ats_active_company');
    }
  }

  /**
   * @description Obtiene el listado completo de empresas registradas en la base de datos central de ATS.
   * @returns Observable con la respuesta de la API conteniendo el arreglo de empresas.
   */
  public getCompanies(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}companies`);
  }

  /**
   * @description Recupera las empresas a las que pertenece un usuario específico según su UUID.
   * @param usr_uuid UUID del usuario a consultar.
   * @returns Observable con el listado de relaciones empresa-usuario.
   */
  public getUserCompanies(usr_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}user-companies/user/${usr_uuid}`);
  }

  /**
   * @description Consulta el detalle completo de una empresa específica por su UUID.
   * @param cmp_uuid Identificador único de la empresa.
   * @returns Observable con la entidad de la empresa encontrada.
   */
  public getCompanyById(cmp_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}company/${cmp_uuid}`);
  }

  /**
   * @description Registra una nueva empresa en el catálogo central de ATS.
   * @param cmpData Datos del formulario de alta de empresa.
   * @returns Observable con el resultado de la creación y la entidad generada.
   */
  public saveCompany(cmpData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}company`, cmpData);
  }

  /**
   * @description Actualiza los datos de una empresa existente en la plataforma.
   * @param cmp_uuid UUID de la empresa a modificar.
   * @param cmpData Datos actualizados de la empresa.
   * @returns Observable con el resultado de la actualización.
   */
  public updateCompany(cmp_uuid: string, cmpData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}company/${cmp_uuid}`, cmpData);
  }

  /**
   * @description Elimina o da de baja una empresa del sistema central.
   * @param cmp_uuid UUID de la empresa a eliminar.
   * @returns Observable con la confirmación de eliminación.
   */
  public deleteCompany(cmp_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}company/${cmp_uuid}`);
  }

  /**
   * @description Obtiene todas las relaciones globales de usuarios y empresas del sistema.
   * @returns Observable con la nómina completa de vínculos.
   */
  public getAllUserCompanies(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}user-companies`);
  }

  /**
   * @description Vincula un usuario a una empresa asignándole un rol específico (OWNER, ADMIN, MEMBER, AUDITOR).
   * @param relationData Objeto con usr_uuid, cmp_uuid, usrcmp_role y usrcmp_active.
   * @returns Observable con la relación creada.
   */
  public saveUserCompany(relationData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}user-company`, relationData);
  }

  /**
   * @description Desvincula a un usuario de una empresa eliminando su relación de membresía.
   * @param usrcmp_uuid UUID de la relación usuario-empresa a eliminar.
   * @returns Observable con el resultado de la eliminación.
   */
  public deleteUserCompany(usrcmp_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}user-company/${usrcmp_uuid}`);
  }

  /**
   * @description Obtiene el directorio general de usuarios registrados en la plataforma.
   * @returns Observable con el arreglo de usuarios.
   */
  public getUsers(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}users`);
  }

  /**
   * @description Registra un nuevo usuario en la base de datos central de ATS.
   * @param userData Datos del perfil del usuario a crear.
   * @returns Observable con el usuario registrado.
   */
  public saveUser(userData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}user`, userData);
  }

  /**
   * @description Descubre y consulta las empresas alojadas remotamente en la base de datos de una app satélite.
   * @param app_uuid UUID de la aplicación satélite a interrogar.
   * @returns Observable con la lista de empresas remotas detectadas.
   */
  public getRemoteCompaniesByApp(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}applications/${app_uuid}/remote-companies`);
  }

  /**
   * @description Descubre y consulta los usuarios registrados remotamente en una aplicación satélite.
   * @param app_uuid UUID de la aplicación satélite a interrogar.
   * @returns Observable con la lista de usuarios remotos detectados.
   */
  public getRemoteUsersByApp(app_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}applications/${app_uuid}/remote-users`);
  }
}
