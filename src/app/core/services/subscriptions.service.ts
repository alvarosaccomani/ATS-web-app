import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa la suscripción activa de un suscriptor (Usuario o Empresa) a un plan de una aplicación.
 */
export interface SubscriptionItem {
  /** @description Identificador único universal (UUID) de la suscripción. */
  sub_uuid: string;
  /** @description UUID del plan comercial contratado. */
  pla_uuid: string;
  /** @description UUID de la aplicación a la que pertenece la suscripción. */
  app_uuid: string;
  /** @description Tipo de entidad suscriptora: 'USER' (usuario particular) o 'COMPANY' (empresa/tenant). */
  sub_subscribertype: 'USER' | 'COMPANY';
  /** @description UUID del usuario suscriptor (cuando el tipo es USER). */
  usr_uuid?: string;
  /** @description UUID de la empresa suscriptora (cuando el tipo es COMPANY). */
  cmp_uuid?: string;
  /** @description Estado administrativo de la suscripción: ACTIVE, PAST_DUE, CANCELLED o TRIAL. */
  sub_status: 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'TRIAL';
  /** @description Fecha y hora ISO de inicio de la vigencia de la suscripción. */
  sub_startsat: string;
  /** @description Fecha pactada para la próxima renovación periódica (opcional). */
  sub_renewsat?: string;
  /** @description Fecha final de culminación del contrato de servicio (opcional). */
  sub_endsat?: string;
  /** @description Indica si la suscripción se encuentra activa operativamente. */
  sub_active?: boolean;
  /** @description Objeto expandido con los detalles del plan asociado. */
  plan?: any;
  /** @description Objeto expandido con los datos de la aplicación vinculada. */
  application?: any;
}

/**
 * @description Servicio para la gestión de contratos de suscripción, altas nativas y control
 * de estados de licenciamiento para usuarios y empresas en ATS.
 */
@Injectable({
  providedIn: 'root'
})
export class SubscriptionsService {

  /**
   * @description Constructor del servicio de suscripciones.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Consulta todas las suscripciones registradas en la plataforma central.
   * @returns Observable con el arreglo completo de suscripciones.
   */
  public getSubscriptions(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}subscriptions`);
  }

  /**
   * @description Recupera las suscripciones contratadas por un suscriptor específico (Usuario o Empresa).
   * @param type Tipo de suscriptor: 'USER' o 'COMPANY'.
   * @param id UUID del usuario o de la empresa correspondiente.
   * @returns Observable con el listado de suscripciones del suscriptor.
   */
  public getSubscriptionsBySubscriber(type: 'USER' | 'COMPANY', id: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}subscriptions/subscriber/${type}/${id}`);
  }

  /**
   * @description Consulta los datos detallados de una suscripción según su UUID.
   * @param sub_uuid Identificador único de la suscripción.
   * @returns Observable con el registro de la suscripción.
   */
  public getSubscriptionById(sub_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}subscription/${sub_uuid}`);
  }

  /**
   * @description Registra manualmente una nueva suscripción en el sistema.
   * @param subData Datos del contrato de suscripción.
   * @returns Observable con la respuesta de creación.
   */
  public saveSubscription(subData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}subscription`, subData);
  }

  /**
   * @description Ejecuta el alta nativa de una suscripción vinculando automáticamente los accesos satélites.
   * @param data Parámetros de suscripción nativa: código de app, UUID de plan y datos del suscriptor.
   * @returns Observable con la confirmación de la suscripción nativa.
   */
  public subscribeNatively(data: { app_cod: string; pla_uuid: string; subscriber_type: 'USER' | 'COMPANY'; subscriber_id: string }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}subscription/subscribe-natively`, data);
  }

  /**
   * @description Actualiza las condiciones o estado de una suscripción vigente.
   * @param sub_uuid UUID de la suscripción a modificar.
   * @param subData Datos actualizados.
   * @returns Observable con el resultado de la actualización.
   */
  public updateSubscription(sub_uuid: string, subData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}subscription/${sub_uuid}`, subData);
  }

  /**
   * @description Da de baja o rescinde una suscripción en el sistema.
   * @param sub_uuid UUID de la suscripción a eliminar.
   * @returns Observable con la confirmación de baja.
   */
  public deleteSubscription(sub_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}subscription/${sub_uuid}`);
  }

  /**
   * @description Otorga una suscripción bonificada / de cortesía a un usuario para una aplicación satélite.
   * @param payload Datos de la bonificación (usr_uuid, app_uuid, pla_uuid opcional, duration_months).
   */
  public grantComplimentary(payload: { usr_uuid: string; app_uuid: string; pla_uuid?: string; duration_months?: number }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}subscriptions/grant-complimentary`, payload);
  }

  /**
   * @description Revoca o cancela la suscripción activa de un usuario para una aplicación satélite.
   * @param payload Identificadores de usuario y aplicación a revocar.
   */
  public revokeSubscription(payload: { usr_uuid: string; app_uuid: string }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}subscriptions/revoke`, payload);
  }
}
