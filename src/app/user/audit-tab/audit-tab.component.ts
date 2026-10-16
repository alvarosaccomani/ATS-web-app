import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UsersService } from '../../core/services/users.service';
import { UserAuthLogsService, UserAuthLogItem } from '../../core/services/user-auth-logs.service';
import { SystemEventsService, SystemEventItem } from '../../core/services/system-events.service';
import { SocketService } from '../../core/services/socket.service';
import { Subscription } from 'rxjs';

/**
 * @description Componente del módulo de Auditoría, Seguridad y Telemetría en ATS.
 * Administra el directorio de usuarios, la bitácora de accesos y autenticaciones (`UserAuthLogItem`)
 * y el flujo de eventos del sistema (`SystemEventItem`) con recepción en tiempo real vía WebSockets.
 */
@Component({
  selector: 'app-audit-tab',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './audit-tab.component.html',
  styleUrl: './audit-tab.component.scss',
})
export class AuditTabComponent implements OnInit, OnDestroy {
  /** @description Modo de vista activo: 'list' (paneles de auditoría) o 'edit' (edición de perfil de usuario). */
  public auditViewMode: 'list' | 'edit' = 'list';
  
  // Auditoría: Listado y Formulario
  /** @description Listado de usuarios cargados para gobernanza de cuentas. */
  usersList: any[] = [];
  /** @description Indicador de carga de usuarios. */
  loadingUsers = false;
  /** @description Usuario seleccionado actualmente para edición. */
  selectedUser: any = null;
  /** @description Formulario reactivo para modificación de perfil de usuario. */
  editForm!: FormGroup;
  /** @description Bandera de envío del formulario de edición. */
  submitted = false;
  /** @description Indicador de proceso de guardado. */
  loadingSave = false;
  /** @description Mensaje de error para feedback visual. */
  errorMessage = '';
  /** @description Mensaje de confirmación temporal. */
  successMessage = '';

  /** @description Registros de auditoría de autenticación cargados. */
  public auditLogs: UserAuthLogItem[] = [];
  /** @description Indicador de carga de logs de autenticación. */
  public loadingAuditLogs = false;

  /** @description Sub-pestaña de logs activa: 'auth' (autenticaciones) o 'system' (eventos de sistema). */
  public activeLogsTab: 'auth' | 'system' = 'auth';
  /** @description Registros de telemetría y eventos del sistema cargados. */
  public systemEvents: SystemEventItem[] = [];
  /** @description Indicador de carga de eventos de sistema. */
  public loadingSystemEvents = false;

  // Variables de Paginación
  /** @description Página activa para el listado de usuarios. */
  public usersPage = 1;
  /** @description Cantidad de usuarios por página. */
  public usersPerPage = 10;
  /** @description Total de usuarios en el sistema. */
  public usersTotal = 0;
  /** @description Total de páginas computadas de usuarios. */
  public usersTotalPages = 1;
  /** @description Índice inicial del rango visible de usuarios. */
  public usersShowingFrom = 0;
  /** @description Índice final del rango visible de usuarios. */
  public usersShowingTo = 0;

  /** @description Página activa para logs de autenticación. */
  public authLogsPage = 1;
  /** @description Cantidad de logs de autenticación por página. */
  public authLogsPerPage = 10;
  /** @description Total general de logs de autenticación. */
  public authLogsTotal = 0;
  /** @description Total de páginas computadas de logs de autenticación. */
  public authLogsTotalPages = 1;
  /** @description Índice inicial visible de logs de autenticación. */
  public authLogsShowingFrom = 0;
  /** @description Índice final visible de logs de autenticación. */
  public authLogsShowingTo = 0;

  /** @description Página activa para eventos de sistema. */
  public systemEventsPage = 1;
  /** @description Cantidad de eventos de sistema por página. */
  public systemEventsPerPage = 10;
  /** @description Total general de eventos de sistema. */
  public systemEventsTotal = 0;
  /** @description Total de páginas computadas de eventos de sistema. */
  public systemEventsTotalPages = 1;
  /** @description Índice inicial visible de eventos de sistema. */
  public systemEventsShowingFrom = 0;
  /** @description Índice final visible de eventos de sistema. */
  public systemEventsShowingTo = 0;

  private socketSubs: Subscription[] = [];

  constructor(
    public _authService: AuthService,
    private _usersService: UsersService,
    private _userAuthLogsService: UserAuthLogsService,
    private _systemEventsService: SystemEventsService,
    private _socketService: SocketService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadUsers();
    this.loadAuditLogs();
    this.loadSystemEvents();
    this.setupSocketListeners();
  }

  ngOnDestroy(): void {
    this.socketSubs.forEach(sub => sub.unsubscribe());
  }

  private initForm(): void {
    this.editForm = this.fb.group({
      usr_nick: ['', [Validators.required]],
      usr_email: ['', [Validators.required, Validators.email]],
      usr_name: ['', [Validators.required]],
      usr_surname: ['', [Validators.required]],
      usr_sysadmin: [false],
      usr_confirmed: [false]
    });
  }

  private setupSocketListeners(): void {
    this.socketSubs.push(
      this._socketService.onEvent<any>('user_created').subscribe(() => {
        this.loadUsers();
      })
    );
    this.socketSubs.push(
      this._socketService.onEvent<any>('user_deleted').subscribe(() => {
        this.loadUsers();
      })
    );
    this.socketSubs.push(
      this._socketService.onEvent<any>('auth_log_created').subscribe(() => {
        this.loadAuditLogs();
      })
    );
  }

  public loadUsers(): void {
    this.loadingUsers = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    this._usersService.getUsers('all', this.usersPage, this.usersPerPage).subscribe({
      next: (response: any) => {
        this.loadingUsers = false;
        this.usersList = response.data || [];
        this.usersTotal = response.total || 0;
        this.usersTotalPages = response.totalPages || 1;
        this.usersShowingFrom = response.item || 0;
        this.usersShowingTo = response.itemOf || 0;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        this.loadingUsers = false;
        this.errorMessage = 'No se pudo recuperar los usuarios de la base de datos.';
        this.cdr.detectChanges();
      }
    });
  }

  public loadAuditLogs(): void {
    this.loadingAuditLogs = true;
    this.cdr.detectChanges();
    this._userAuthLogsService.getUserAuthLogs(this.authLogsPage, this.authLogsPerPage).subscribe({
      next: (response: any) => {
        this.loadingAuditLogs = false;
        if (response.success) {
          this.auditLogs = response.data || [];
          this.authLogsTotal = response.total || 0;
          this.authLogsTotalPages = response.totalPages || 1;
          this.authLogsShowingFrom = response.item || 0;
          this.authLogsShowingTo = response.itemOf || 0;
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingAuditLogs = false;
        this.cdr.detectChanges();
      }
    });
  }

  public loadSystemEvents(): void {
    this.loadingSystemEvents = true;
    this.cdr.detectChanges();
    this._systemEventsService.getSystemEvents(this.systemEventsPage, this.systemEventsPerPage).subscribe({
      next: (response: any) => {
        this.loadingSystemEvents = false;
        if (response.success) {
          this.systemEvents = response.data || [];
          this.systemEventsTotal = response.total || 0;
          this.systemEventsTotalPages = response.totalPages || 1;
          this.systemEventsShowingFrom = response.item || 0;
          this.systemEventsShowingTo = response.itemOf || 0;
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingSystemEvents = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Métodos de cambio de página
  public changeUsersPage(page: number): void {
    if (page >= 1 && page <= this.usersTotalPages) {
      this.usersPage = page;
      this.loadUsers();
    }
  }

  public changeAuthPage(page: number): void {
    if (page >= 1 && page <= this.authLogsTotalPages) {
      this.authLogsPage = page;
      this.loadAuditLogs();
    }
  }

  public changeSystemPage(page: number): void {
    if (page >= 1 && page <= this.systemEventsTotalPages) {
      this.systemEventsPage = page;
      this.loadSystemEvents();
    }
  }

  public getUserApplications(user: any): any[] {
    const apps = new Map<string, any>();

    if (user && user.subscriptions && Array.isArray(user.subscriptions)) {
      user.subscriptions.forEach((sub: any) => {
        if (sub.sub_active && sub.application) {
          apps.set(sub.application.app_uuid, sub.application);
        }
      });
    }

    if (user && user.companies && Array.isArray(user.companies)) {
      user.companies.forEach((company: any) => {
        if (company.subscriptions && Array.isArray(company.subscriptions)) {
          company.subscriptions.forEach((sub: any) => {
            if (sub.sub_active && sub.application) {
              apps.set(sub.application.app_uuid, sub.application);
            }
          });
        }
      });
    }

    return Array.from(apps.values());
  }

  public formatDetailsShort(details: any): string {
    if (!details) return 'N/A';
    if (typeof details === 'string') {
      return details;
    }
    return JSON.stringify(details);
  }

  public formatDetailsLong(details: any): string {
    if (!details) return 'N/A';
    if (typeof details === 'string') {
      try {
        return JSON.stringify(JSON.parse(details), null, 2);
      } catch {
        return details;
      }
    }
    return JSON.stringify(details, null, 2);
  }

  public enterEditMode(user: any): void {
    this.selectedUser = user;
    this.auditViewMode = 'edit';
    this.submitted = false;
    this.errorMessage = '';
    this.successMessage = '';
    
    this.editForm.patchValue({
      usr_nick: user.usr_nick,
      usr_email: user.usr_email,
      usr_name: user.usr_name,
      usr_surname: user.usr_surname,
      usr_sysadmin: !!user.usr_sysadmin,
      usr_confirmed: !!user.usr_confirmed
    });
    this.cdr.detectChanges();
  }

  public exitEditMode(): void {
    this.selectedUser = null;
    this.auditViewMode = 'list';
    this.editForm.reset();
    this.cdr.detectChanges();
  }

  public saveEditedUser(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.editForm.invalid || !this.selectedUser) {
      return;
    }

    this.loadingSave = true;
    this.cdr.detectChanges();
    this._usersService.updateUser(this.selectedUser.usr_uuid, this.editForm.value).subscribe({
      next: (response: any) => {
        this.loadingSave = false;
        this.successMessage = 'Usuario actualizado correctamente.';
        this.cdr.detectChanges();
        this.loadUsers();
        
        setTimeout(() => {
          this.exitEditMode();
        }, 1500);
      },
      error: (error: any) => {
        this.loadingSave = false;
        this.errorMessage = error.error?.error || error.error?.message || 'Ocurrió un error al intentar actualizar el usuario.';
        this.cdr.detectChanges();
      }
    });
  }

  public deleteUser(usr_uuid: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      this._usersService.deleteUser(usr_uuid).subscribe({
        next: () => {
          this.loadUsers();
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'No se pudo eliminar el usuario seleccionado.';
          this.cdr.detectChanges();
        }
      });
    }
  }
}
