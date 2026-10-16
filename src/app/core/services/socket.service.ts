import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * @description Servicio de comunicación en tiempo real bidireccional basado en Socket.IO.
 * Establece y mantiene la conexión por WebSockets con el gateway central de ATS
 * para transmitir eventos de telemetría, cambios de estado en tickets y alertas del sistema.
 */
@Injectable({
  providedIn: 'root'
})
export class SocketService {
  /**
   * @description Instancia del cliente Socket.IO conectado al servidor.
   * @private
   */
  private socket: Socket;

  /**
   * @description Inicializa la conexión por WebSocket configurando auto-reconexión y transporte preferente.
   */
  constructor() {
    // Extrae la URL base del servidor (ej: http://localhost:3005) a partir de apiUrl
    const serverUrl = environment.apiUrl.replace(/\/api\/$/, '') || 'http://localhost:3005';
    this.socket = io(serverUrl, {
      transports: ['websocket'],
      autoConnect: true
    });
  }

  /**
   * @description Escucha de forma reactiva cualquier evento emitido por el servidor de sockets.
   * Devuelve un Observable que emite los datos recibidos y se desuscribe automáticamente liberando el listener.
   *
   * @template T Tipo de dato esperado en la carga útil del evento.
   * @param eventName Nombre del evento del socket (ej. 'ticket:updated', 'system:event').
   * @returns Observable que emite la carga útil del evento cada vez que el servidor lo despacha.
   */
  public onEvent<T>(eventName: string): Observable<T> {
    return new Observable<T>((observer) => {
      this.socket.on(eventName, (data: T) => {
        observer.next(data);
      });

      return () => {
        this.socket.off(eventName);
      };
    });
  }

  /**
   * @description Emite un mensaje o evento desde el cliente Angular hacia el servidor de Socket.IO.
   *
   * @param eventName Nombre del canal o evento a emitir.
   * @param data Objeto o carga útil enviada con el evento.
   * @returns void
   */
  public emitEvent(eventName: string, data: any): void {
    this.socket.emit(eventName, data);
  }
}
