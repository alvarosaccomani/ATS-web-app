import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../core/services/users.service';

/**
 * @description Representa una aplicación satélite disponible en el ecosistema.
 */
export interface SatelliteAppHeader {
  app_uuid: string;
  app_cod: string;
  app_name: string;
  app_type: string;
  bkColor?: string | null;
  frColor?: string | null;
}

/**
 * @description Estado de relación de un usuario con un satélite (suscripción y presencia).
 */
export interface UserSatelliteRelation {
  app_uuid: string;
  app_cod: string;
  app_name: string;
  app_url: string;
  app_type: string;
  bkColor?: string | null;
  frColor?: string | null;
  isSubscribed: boolean;
  subAccessType: 'SYSADMIN' | 'USER' | 'COMPANY' | 'NONE';
  planName: string | null;
  companyName: string | null;
  subStatus: string | null;
  renewsAt: string | null;
  hasSSOActivity: boolean;
  lastSSOAt: string | null;
  isCreatedInSatellite: boolean;
}

/**
 * @description Usuario consolidado con su matriz de satélites y empresas vinculadas.
 */
export interface UserMatrixItem {
  usr_uuid: string;
  usr_name: string;
  usr_surname: string;
  usr_email: string;
  usr_nick: string;
  usr_sysadmin: boolean;
  usr_confirmed: boolean;
  usr_online: boolean;
  usr_image?: string;
  usr_createdat: string;
  companies: Array<{ cmp_uuid: string; cmp_name: string; cmp_cod: string }>;
  satellites: UserSatelliteRelation[];
}

/**
 * @description Componente de Administración y Auditoría de Usuarios Globales.
 * Visualiza la matriz completa de presencia y suscripciones en plataformas satélites de ATS.
 */
@Component({
  selector: 'app-users-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users-tab.component.html',
  styleUrl: './users-tab.component.scss'
})
export class UsersTabComponent implements OnInit {
  /** @description Colección de aplicaciones satélites que encabezan la matriz. */
  public applications: SatelliteAppHeader[] = [];

  /** @description Lista completa de usuarios recuperada de ATS Core. */
  public users: UserMatrixItem[] = [];

  /** @description Lista de usuarios filtrada para la vista. */
  public filteredUsers: UserMatrixItem[] = [];

  /** @description Término de búsqueda por nombre, apellido, email o nick. */
  public searchTerm: string = '';

  /** @description Filtro por satélite específico ('all' o app_uuid). */
  public satelliteFilter: string = 'all';

  /** @description Filtro por estado de suscripción ('all', 'subscribed', 'unsubscribed'). */
  public subscriptionFilter: 'all' | 'subscribed' | 'unsubscribed' = 'all';

  /** @description Indicador de carga de la matriz. */
  public loading: boolean = false;

  /** @description Mensaje de error para alertas visuales. */
  public errorMessage: string | null = null;

  // Modal de Detalle e Inspección Remota
  /** @description Usuario seleccionado para ver el detalle y escanear presencia remota. */
  public selectedUser: UserMatrixItem | null = null;

  /** @description Control de visibilidad del modal de detalle. */
  public isDetailModalOpen: boolean = false;

  /** @description Indicador de progreso de verificación remota en vivo. */
  public verifyingRemote: boolean = false;

  /** @description Resultados devueltos por el escaneo en vivo de APIs satélite. */
  public remoteVerificationResults: any[] = [];

  constructor(
    private _usersService: UsersService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSatellitesMatrix();
  }

  /**
   * @description Consulta en ATS Core la matriz completa de usuarios cruzada con todos los satélites.
   */
  public loadSatellitesMatrix(): void {
    this.loading = true;
    this.errorMessage = null;
    this.cdr.detectChanges();

    this._usersService.getUsersSatellitesMatrix().subscribe({
      next: (response: any) => {
        this.loading = false;
        if (response.success && response.data) {
          this.applications = response.data.applications || [];
          this.users = response.data.users || [];
          this.applyFilters();
        } else {
          this.errorMessage = response.message || 'No se pudieron recuperar los datos de usuarios.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMessage = err.error?.message || err.message || 'Error de conexión con ATS Core.';
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * @description Aplica los filtros combinados de búsqueda de texto, satélite y suscripción.
   */
  public applyFilters(): void {
    const term = (this.searchTerm || '').toLowerCase().trim();

    this.filteredUsers = this.users.filter((user) => {
      // 1. Filtro textual
      const fullName = `${user.usr_name || ''} ${user.usr_surname || ''}`.toLowerCase();
      const email = (user.usr_email || '').toLowerCase();
      const nick = (user.usr_nick || '').toLowerCase();

      const matchesText = !term || fullName.includes(term) || email.includes(term) || nick.includes(term);
      if (!matchesText) return false;

      // 2. Filtro por satélite
      if (this.satelliteFilter !== 'all') {
        const sat = user.satellites.find((s) => s.app_uuid === this.satelliteFilter);
        if (!sat || (!sat.isSubscribed && !sat.isCreatedInSatellite)) {
          return false;
        }
      }

      // 3. Filtro por suscripción general
      if (this.subscriptionFilter === 'subscribed') {
        const hasAnySub = user.usr_sysadmin || user.satellites.some((s) => s.isSubscribed);
        if (!hasAnySub) return false;
      } else if (this.subscriptionFilter === 'unsubscribed') {
        const hasAnySub = user.usr_sysadmin || user.satellites.some((s) => s.isSubscribed);
        if (hasAnySub) return false;
      }

      return true;
    });

    this.cdr.detectChanges();
  }

  /**
   * @description Abre el modal de inspección detallada de un usuario.
   */
  public openUserDetail(user: UserMatrixItem): void {
    this.selectedUser = user;
    this.isDetailModalOpen = true;
    this.remoteVerificationResults = [];
    this.verifyingRemote = false;
    this.cdr.detectChanges();
  }

  /**
   * @description Cierra el modal de detalle.
   */
  public closeUserDetail(): void {
    this.isDetailModalOpen = false;
    this.selectedUser = null;
    this.remoteVerificationResults = [];
    this.verifyingRemote = false;
  }

  /**
   * @description Dispara la verificación en vivo en las bases de datos de todos los satélites
   * para auditar si el usuario está físicamente aprovisionado en este momento.
   */
  public triggerLivePresenceCheck(): void {
    if (!this.selectedUser) return;

    this.verifyingRemote = true;
    this.remoteVerificationResults = [];
    this.cdr.detectChanges();

    this._usersService.verifyUserSatellitesPresence(this.selectedUser.usr_uuid).subscribe({
      next: (res: any) => {
        this.verifyingRemote = false;
        if (res.success && res.data?.satellitesPresence) {
          this.remoteVerificationResults = res.data.satellitesPresence;
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.verifyingRemote = false;
        console.error('[UsersTab] Error en escaneo en vivo:', err);
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * @description Retorna la cantidad de satélites en los que el usuario tiene suscripción activa.
   */
  public getSubscribedCount(user: UserMatrixItem): number {
    if (user.usr_sysadmin) return this.applications.length;
    return user.satellites.filter((s) => s.isSubscribed).length;
  }

  /**
   * @description Retorna la cantidad de satélites en los que el usuario fue aprovisionado o tiene actividad SSO.
   */
  public getCreatedCount(user: UserMatrixItem): number {
    return user.satellites.filter((s) => s.isCreatedInSatellite).length;
  }
}
