import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa la tipología o categoría de una aplicación dentro de la plataforma ATS.
 */
export interface TypeApplicationItem {
  /** @description Identificador único universal (UUID) del tipo de aplicación. */
  tapp_uuid: string;
  /** @description Código mnemónico del tipo (ej. ERP, CRM, HR, LOGIS). */
  tapp_cod: string;
  /** @description Nombre descriptivo de la categoría. */
  tapp_name: string;
  /** @description Descripción funcional del tipo de aplicación. */
  tapp_description: string;
  /** @description Color de fondo hexadecimal sugerido para el diseño de tarjetas. */
  tapp_bkcolor: string;
  /** @description Color de fuente hexadecimal sugerido para contraste. */
  tapp_frcolor: string;
  /** @description Estado de actividad del tipo de aplicación. */
  tapp_active: boolean;
}

/**
 * @description Servicio para gestionar la categorización y tipología de aplicaciones en ATS.
 */
@Injectable({
  providedIn: 'root'
})
export class TypeApplicationsService {

  /**
   * @description Constructor del servicio de tipos de aplicación.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Obtiene el catálogo completo de tipos de aplicaciones registrados.
   * @returns Observable con el arreglo de categorías de aplicación.
   */
  public getTypeApplications(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}type-applications`);
  }

  /**
   * @description Consulta un tipo de aplicación puntual por su UUID.
   * @param tapp_uuid Identificador del tipo de aplicación.
   * @returns Observable con el tipo consultado.
   */
  public getTypeApplicationById(tapp_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}type-application/${tapp_uuid}`);
  }

  /**
   * @description Registra un nuevo tipo de aplicación en la plataforma.
   * @param typeAppData Información de la nueva categoría.
   * @returns Observable con la respuesta de creación.
   */
  public saveTypeApplication(typeAppData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}type-application`, typeAppData);
  }

  /**
   * @description Actualiza los datos de un tipo de aplicación existente.
   * @param tapp_uuid UUID del tipo a modificar.
   * @param typeAppData Datos actualizados.
   * @returns Observable con el resultado de la actualización.
   */
  public updateTypeApplication(tapp_uuid: string, typeAppData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}type-application/${tapp_uuid}`, typeAppData);
  }

  /**
   * @description Elimina un tipo de aplicación del catálogo.
   * @param tapp_uuid UUID del tipo a dar de baja.
   * @returns Observable con la confirmación de eliminación.
   */
  public deleteTypeApplication(tapp_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}type-application/${tapp_uuid}`);
  }
}
