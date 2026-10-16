import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa un plan comercial de suscripción asociado a una aplicación satélite.
 */
export interface PlanItem {
  /** @description Identificador único universal (UUID) del plan. */
  pla_uuid: string;
  /** @description UUID de la aplicación a la que pertenece el plan. */
  app_uuid: string;
  /** @description Código mnemónico del plan (ej. BASIC, PRO, ENTERPRISE). */
  pla_cod: string;
  /** @description Nombre comercial descriptivo del plan. */
  pla_name: string;
  /** @description Descripción detallada de beneficios o límites del plan (opcional). */
  pla_description?: string;
  /** @description Precio o tarifa base del plan. */
  pla_price: number;
  /** @description Código de moneda de facturación (ej. USD, ARS, BRL). */
  pla_currency: string;
  /** @description Ciclo de facturación: MONTHLY, ANNUALLY, etc. */
  pla_billingcycle: string;
  /** @description Tipo de esquema de precios (ej. FLAT, USAGE_BASED). */
  pla_pricingtype: string;
  /** @description Porcentaje de comisión retenido por la plataforma (opcional). */
  pla_platformfeepercent?: number;
  /** @description Tipo de suscriptor al que apunta el plan: 'USER' o 'COMPANY'. */
  pla_subscribertype?: 'USER' | 'COMPANY';
  /** @description Indica si el plan está activo y disponible para contratación. */
  pla_active?: boolean;
}

/**
 * @description Servicio encargado de la administración del catálogo de planes comerciales
 * y modelos de precios para las aplicaciones del ecosistema ATS.
 */
@Injectable({
  providedIn: 'root'
})
export class PlansService {

  /**
   * @description Constructor del servicio de planes.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Obtiene todos los planes comerciales registrados en ATS.
   * @returns Observable con la lista global de planes.
   */
  public getPlans(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}plans`);
  }

  /**
   * @description Consulta la información detallada de un plan mediante su UUID.
   * @param pla_uuid Identificador único del plan.
   * @returns Observable con el plan consultado.
   */
  public getPlanById(pla_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}plan/${pla_uuid}`);
  }

  /**
   * @description Registra un nuevo plan comercial en el catálogo.
   * @param plaData Datos del plan a crear.
   * @returns Observable con el plan registrado.
   */
  public savePlan(plaData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}plan`, plaData);
  }

  /**
   * @description Actualiza las tarifas, periodicidad o condiciones de un plan existente.
   * @param pla_uuid UUID del plan a modificar.
   * @param plaData Datos actualizados.
   * @returns Observable con el resultado de la actualización.
   */
  public updatePlan(pla_uuid: string, plaData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}plan/${pla_uuid}`, plaData);
  }

  /**
   * @description Da de baja o elimina un plan del catálogo comercial.
   * @param pla_uuid UUID del plan a eliminar.
   * @returns Observable con la confirmación de eliminación.
   */
  public deletePlan(pla_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}plan/${pla_uuid}`);
  }

  /**
   * @description Recupera los planes comerciales habilitados para una aplicación según su código (app_cod).
   * @param app_cod Código de la aplicación satélite.
   * @returns Observable con el arreglo de planes correspondientes a la app.
   */
  public getPlansByAppCod(app_cod: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}plans/app/${app_cod}`);
  }
}
