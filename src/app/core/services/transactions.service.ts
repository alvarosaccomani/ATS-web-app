import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Representa una transacción financiera o registro de pago asociado a suscripciones en ATS.
 */
export interface TransactionItem {
  /** @description Identificador único universal (UUID) de la transacción. */
  trn_uuid: string;
  /** @description UUID del usuario que ejecutó la operación (opcional). */
  usr_uuid?: string;
  /** @description UUID de la suscripción asociada (opcional). */
  sub_uuid?: string;
  /** @description UUID de la empresa o tenant facturado (opcional). */
  cmp_uuid?: string;
  /** @description UUID de la aplicación contratada. */
  app_uuid: string;
  /** @description Nombre del proveedor o pasarela de cobro (ej. Stripe, MercadoPago, WireTransfer). */
  trn_provider: string;
  /** @description Identificador externo provisto por la pasarela de pago (opcional). */
  trn_providerid?: string;
  /** @description Monto bruto total cobrado. */
  trn_amount: number;
  /** @description Código de moneda de la operación (ej. USD, ARS, BRL). */
  trn_currency: string;
  /** @description Comisión o tasa de plataforma deducida. */
  trn_platformfee: number;
  /** @description Importe neto liquidado tras deducciones. */
  trn_netamount: number;
  /** @description Estado de la transacción: PENDING, APPROVED, REJECTED o REFUNDED. */
  trn_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REFUNDED';
  /** @description Medio o forma de pago utilizada (ej. Tarjeta de crédito, Transferencia bancaria). */
  trn_paymentmethod?: string;
  /** @description Concepto o descripción textual del pago. */
  trn_description?: string;
  /** @description Carga de metadatos adicionales en formato JSON (opcional). */
  trn_metadata?: string;
  /** @description Fecha y hora ISO de generación de la transacción. */
  trn_createdat: string;
  /** @description Datos expandidos del usuario pagador. */
  user?: any;
  /** @description Datos expandidos de la empresa facturada. */
  company?: any;
  /** @description Datos expandidos de la aplicación correspondiente. */
  application?: any;
}

/**
 * @description Servicio para la consulta y registro de transacciones financieras y cobros de suscripciones.
 */
@Injectable({
  providedIn: 'root'
})
export class TransactionsService {

  /**
   * @description Constructor del servicio de transacciones.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(
    private http: HttpClient
  ) { }

  /**
   * @description Obtiene el libro mayor completo de transacciones financieras de la plataforma.
   * @returns Observable con el listado de transacciones.
   */
  public getTransactions(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}transactions`);
  }

  /**
   * @description Consulta las transacciones correspondientes a un suscriptor particular (Usuario o Empresa).
   * @param type Tipo de suscriptor ('USER' o 'COMPANY').
   * @param id UUID del suscriptor.
   * @returns Observable con las transacciones asociadas.
   */
  public getTransactionsBySubscriber(type: 'USER' | 'COMPANY', id: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}transactions/subscriber/${type}/${id}`);
  }

  /**
   * @description Consulta el detalle puntual de una transacción mediante su UUID.
   * @param trn_uuid UUID de la transacción.
   * @returns Observable con la transacción encontrada.
   */
  public getTransactionById(trn_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}transaction/${trn_uuid}`);
  }

  /**
   * @description Registra un nuevo movimiento financiero o comprobante de pago en el sistema.
   * @param trnData Información de la transacción a registrar.
   * @returns Observable con la transacción registrada.
   */
  public saveTransaction(trnData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}transaction`, trnData);
  }
}
