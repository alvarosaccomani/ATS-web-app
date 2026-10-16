import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio de Mesa de Ayuda (Helpdesk) para la gestión, seguimiento y resolución
 * de tickets de soporte técnico, incidentes y solicitudes de usuarios.
 */
@Injectable({
  providedIn: 'root'
})
export class TicketsService {

  /**
   * @description Constructor del servicio de tickets de soporte.
   * @param http Cliente HTTP para comunicación REST.
   */
  constructor(private http: HttpClient) { }

  /**
   * @description Obtiene el listado de tickets de soporte aplicando filtros parametrizados y paginación.
   *
   * @param filters Criterios opcionales de búsqueda:
   *   - status: Estado del ticket (ej. OPEN, IN_PROGRESS, RESOLVED, CLOSED).
   *   - type: Tipo de requerimiento (ej. BUG, QUESTION, ENHANCEMENT).
   *   - app_uuid: UUID de la aplicación satélite asociada.
   *   - page: Número de página actual.
   *   - perPage: Cantidad de registros por página.
   * @returns Observable con el resultado paginado de tickets.
   */
  public getTickets(filters?: { status?: string; type?: string; app_uuid?: string; page?: number; perPage?: number }): Observable<any> {
    let params = new HttpParams();
    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.type) params = params.set('type', filters.type);
      if (filters.app_uuid) params = params.set('app_uuid', filters.app_uuid);
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.perPage) params = params.set('perPage', filters.perPage.toString());
    }
    return this.http.get<any>(`${environment.apiUrl}tickets`, { params });
  }

  /**
   * @description Consulta los tickets reportados exclusivamente por el usuario actualmente autenticado.
   * @returns Observable con el listado de tickets propios.
   */
  public getMyTickets(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}tickets/my-tickets`);
  }

  /**
   * @description Obtiene el detalle completo y las respuestas de un ticket específico según su UUID.
   * @param tic_uuid Identificador único del ticket.
   * @returns Observable con la entidad del ticket.
   */
  public getTicketById(tic_uuid: string): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}ticket/${tic_uuid}`);
  }

  /**
   * @description Registra un nuevo ticket de soporte en la plataforma (soporta adjuntos en Base64).
   * @param ticketData Datos del formulario de alta de ticket.
   * @returns Observable con el ticket creado.
   */
  public saveTicket(ticketData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}ticket`, ticketData);
  }

  /**
   * @description Actualiza el estado, respuesta o información de un ticket existente.
   * @param tic_uuid UUID del ticket a modificar.
   * @param ticketData Datos modificados.
   * @returns Observable con la confirmación de actualización.
   */
  public updateTicket(tic_uuid: string, ticketData: any): Observable<any> {
    return this.http.put<any>(`${environment.apiUrl}ticket/${tic_uuid}`, ticketData);
  }

  /**
   * @description Elimina o cierra definitivamente un ticket de soporte.
   * @param tic_uuid UUID del ticket a eliminar.
   * @returns Observable con el resultado de la eliminación.
   */
  public deleteTicket(tic_uuid: string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}ticket/${tic_uuid}`);
  }
}
