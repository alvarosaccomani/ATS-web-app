import { Component, OnInit, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApplicationsService } from '../../core/services/applications.service';
import { CompaniesService } from '../../core/services/companies.service';
import { SubscriptionsService, SubscriptionItem } from '../../core/services/subscriptions.service';
import { PlansService, PlanItem } from '../../core/services/plans.service';

/**
 * @description Estructura de presentación para las tarjetas de aplicación renderizadas en el Launcher.
 */
export interface LauncherApp {
  /** @description Identificador mnemónico o código de la aplicación. */
  id: string;
  /** @description UUID único de la aplicación. */
  app_uuid?: string;
  /** @description Código corto de la aplicación (ej. ERP, CRM). */
  app_cod?: string;
  /** @description Nombre comercial de la aplicación. */
  name: string;
  /** @description Categoría o tipo de software (ej. Core, Logistics). */
  type: string;
  /** @description Resumen descriptivo de la funcionalidad de la aplicación. */
  description: string;
  /** @description Nombre de la base de datos remota del satélite. */
  dbName: string;
  /** @description URL de destino donde se ejecuta la aplicación. */
  url: string;
  /** @description Indica si el usuario o tenant activo cuenta con acceso y suscripción habilitada. */
  hasAccess: boolean;
  /** @description Nombre del plan comercial contratado o indicación de acceso SysAdmin. */
  activePlanName?: string;
  /** @description Fecha pactada para la próxima renovación de la suscripción. */
  renewsat?: string;
  /** @description Color de fondo hexadecimal sugerido para la tarjeta. */
  bkColor?: string | null;
  /** @description Color de tipografía sugerido para contraste en la tarjeta. */
  frColor?: string | null;
}

/**
 * @description Componente del Lanzador (Launcher) de Aplicaciones Satélites.
 * Reacciona dinámicamente a la empresa activa mediante Angular Signals, evalúa las suscripciones
 * y despacha tokens Single Sign-On (SSO) al hacer clic sobre las tarjetas de aplicación autorizadas.
 */
@Component({
  selector: 'app-launcher-tab',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './launcher-tab.component.html',
  styleUrl: './launcher-tab.component.scss',
})
export class LauncherTabComponent implements OnInit {
  /** @description Colección procesada de tarjetas de aplicaciones listas para renderizar. */
  public launcherApps: LauncherApp[] = [];
  /** @description Suscripciones activas vinculadas al tenant o usuario actual. */
  public activeSubscriptions: SubscriptionItem[] = [];
  /** @description Indicador de carga de datos para mostrar spinners en la grilla del launcher. */
  public loadingApps = false;

  // Estado para el modal de suscripción directa desde el Launcher
  public isSubscribeModalOpen = false;
  public selectedAppForSub: LauncherApp | null = null;
  public availablePlansForApp: PlanItem[] = [];
  public loadingPlans = false;
  public subscribingPlanUuid: string | null = null;
  public subscriptionSuccessMsg: string | null = null;
  public subscriptionErrorMsg: string | null = null;

  /**
   * @description Constructor del Launcher. Configura un `effect()` reactivo para refrescar
   * las aplicaciones automáticamente cada vez que el usuario conmuta la empresa activa en `CompaniesService`.
   *
   * @param _authService Servicio de autenticación para obtener el usuario y emitir tokens SSO.
   * @param _companiesService Servicio de empresas que expone el Signal `activeCompany`.
   * @param _applicationsService Servicio de catálogo de aplicaciones satélites.
   * @param _subscriptionsService Servicio de verificación de suscripciones contratadas.
   * @param _plansService Servicio de consulta de planes comerciales.
   * @param router Router de Angular para redirecciones a la pantalla de suscripciones.
   * @param cdr Detector de cambios de Angular.
   */
  constructor(
    public _authService: AuthService,
    public _companiesService: CompaniesService,
    private _applicationsService: ApplicationsService,
    private _subscriptionsService: SubscriptionsService,
    private _plansService: PlansService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Escuchar cambios reactivos en la empresa activa usando Angular Signals
    effect(() => {
      const activeCmp = this._companiesService.activeCompany();
      this.loadApplicationsAndSubscriptions();
    });
  }

  /**
   * @description Inicializa el componente ejecutando la primera carga de aplicaciones y suscripciones,
   * y suscribe a los queryParams para abrir automáticamente el modal de suscripción si proviene de un satélite.
   */
  ngOnInit(): void {
    this.loadApplicationsAndSubscriptions();

    this.route.queryParams.subscribe((params) => {
      const target = params['subscribe'] || params['app'];
      if (target && this.launcherApps.length > 0) {
        this.checkAutoOpenSubscription(target);
      }
    });
  }

  /**
   * @description Carga las suscripciones vigentes para el contexto activo (Empresa o Usuario particular)
   * y posteriormente desencadena la consulta al catálogo de aplicaciones.
   */
  public loadApplicationsAndSubscriptions(): void {
    this.loadingApps = true;
    this.cdr.detectChanges();
    const activeCmp = this._companiesService.activeCompany();
    const user = this._authService.currentUser();

    // 1. Cargar suscripciones del contexto activo (EMPRESA o USUARIO)
    if (activeCmp?.cmp_uuid) {
      this._subscriptionsService.getSubscriptionsBySubscriber('COMPANY', activeCmp.cmp_uuid).subscribe({
        next: (subRes: any) => {
          this.activeSubscriptions = subRes.data || [];
          this.fetchAppsCatalog();
        },
        error: () => {
          this.activeSubscriptions = [];
          this.fetchAppsCatalog();
        }
      });
    } else if (user?.usr_uuid) {
      this._subscriptionsService.getSubscriptionsBySubscriber('USER', user.usr_uuid).subscribe({
        next: (subRes: any) => {
          this.activeSubscriptions = subRes.data || [];
          this.fetchAppsCatalog();
        },
        error: () => {
          this.activeSubscriptions = [];
          this.fetchAppsCatalog();
        }
      });
    } else {
      this.activeSubscriptions = [];
      this.fetchAppsCatalog();
    }
  }

  /**
   * @description Consulta el catálogo de aplicaciones y cruza cada ítem con las suscripciones activas
   * para computar el estado de acceso (`hasAccess`), nombre del plan y colores visuales.
   * @private
   */
  private fetchAppsCatalog(): void {
    const user = this._authService.currentUser();
    const isSysAdmin = !!user?.usr_sysadmin;

    this._applicationsService.getApplications().subscribe({
      next: (response: any) => {
        this.loadingApps = false;
        if (response.success && Array.isArray(response.data)) {
          // Filtrar solo las aplicaciones activas destinadas a mostrarse en el lanzador
          const rawApps = response.data.filter((app: any) => app.app_active && app.app_hasaccess);

          this.launcherApps = rawApps.map((app: any) => {
            const matchingSub = this.activeSubscriptions.find(
              (sub: SubscriptionItem) => sub.app_uuid === app.app_uuid && (sub.sub_active || sub.sub_status === 'ACTIVE')
            );

            const hasAccess = isSysAdmin || !!matchingSub;
            const activePlanName = isSysAdmin
              ? 'Acceso SysAdmin'
              : (matchingSub?.plan?.pla_name || (hasAccess ? 'Plan Activo' : undefined));

            return {
              id: app.app_cod || app.app_uuid,
              app_uuid: app.app_uuid,
              app_cod: app.app_cod,
              name: app.app_name,
              type: app.typeApplication?.tapp_name || app.typeApplication?.tapp_cod || 'Core',
              description: app.app_description,
              dbName: app.app_dbname,
              url: app.app_url,
              hasAccess,
              activePlanName,
              renewsat: matchingSub?.sub_renewsat,
              bkColor: app.typeApplication?.tapp_bkcolor || null,
              frColor: app.typeApplication?.tapp_frcolor || null
            };
          });
        }
        this.cdr.detectChanges();
        this.checkAutoOpenSubscription();
      },
      error: (error: any) => {
        this.loadingApps = false;
        console.error('[LauncherTab] Error al cargar catálogo de launcher:', error);
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * @description Abre la aplicación satélite seleccionada. Si la app posee UUID, solicita un token SSO firmado
   * y abre una pestaña nueva redirigiendo a `${app.url}/auth/sso?token=${ssoToken}` para iniciar sesión de forma transparente.
   *
   * @param app Objeto de la aplicación a iniciar.
   */
  public launchApp(app: LauncherApp): void {
    if (!app.app_uuid) {
      window.open(app.url, '_blank');
      return;
    }

    const activeCmp = this._companiesService.activeCompany();
    console.log(`[SSO] Solicitando token de intercambio para la app: ${app.name}`);
    this._authService.getSSOToken(app.app_uuid, activeCmp?.cmp_uuid).subscribe({
      next: (response: any) => {
        if (response.success && response.data?.token) {
          const ssoUrl = `${app.url}/auth/sso?token=${response.data.token}`;
          console.log(`[Router SSO] Redirigiendo hacia: ${ssoUrl}`);
          window.open(ssoUrl, '_blank');
        } else {
          window.open(app.url, '_blank');
        }
      },
      error: () => {
        window.open(app.url, '_blank');
      }
    });
  }

  /**
   * @description Abre el modal para seleccionar y contratar un plan para la aplicación seleccionada.
   * @param app Objeto de la aplicación satélite.
   */
  public openSubscribeModal(app: LauncherApp): void {
    this.selectedAppForSub = app;
    this.isSubscribeModalOpen = true;
    this.loadingPlans = true;
    this.availablePlansForApp = [];
    this.subscriptionSuccessMsg = null;
    this.subscriptionErrorMsg = null;
    this.cdr.detectChanges();

    const targetAppCod = app.app_cod || app.app_uuid || app.id;
    this._plansService.getPlansByAppCod(targetAppCod).subscribe({
      next: (res: any) => {
        this.loadingPlans = false;
        if (res.success && Array.isArray(res.data)) {
          this.availablePlansForApp = res.data;
        } else {
          this.availablePlansForApp = [];
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingPlans = false;
        this.subscriptionErrorMsg = 'Error al cargar los planes disponibles para esta aplicación.';
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * @description Cierra el modal de suscripción directa.
   */
  public closeSubscribeModal(): void {
    this.isSubscribeModalOpen = false;
    this.selectedAppForSub = null;
    this.availablePlansForApp = [];
    this.subscriptionSuccessMsg = null;
    this.subscriptionErrorMsg = null;
  }

  /**
   * @description Confirma la contratación nativa de un plan para el contexto activo (Empresa o Usuario).
   * @param plan Objeto del plan seleccionado.
   */
  public confirmSubscription(plan: PlanItem): void {
    if (!this.selectedAppForSub) return;

    const activeCmp = this._companiesService.activeCompany();
    const user = this._authService.currentUser();

    const subscriberType: 'USER' | 'COMPANY' = activeCmp?.cmp_uuid ? 'COMPANY' : 'USER';
    const subscriberId = activeCmp?.cmp_uuid || user?.usr_uuid;

    if (!subscriberId) {
      this.subscriptionErrorMsg = 'No se pudo determinar el suscriptor activo.';
      return;
    }

    this.subscribingPlanUuid = plan.pla_uuid;
    this.subscriptionErrorMsg = null;
    this.subscriptionSuccessMsg = null;
    this.cdr.detectChanges();

    const payload = {
      app_cod: this.selectedAppForSub.app_cod || this.selectedAppForSub.app_uuid || this.selectedAppForSub.id,
      pla_uuid: plan.pla_uuid,
      subscriber_type: subscriberType,
      subscriber_id: subscriberId
    };

    this._subscriptionsService.subscribeNatively(payload).subscribe({
      next: (res: any) => {
        this.subscribingPlanUuid = null;
        if (res.success) {
          this.subscriptionSuccessMsg = `¡Suscripción al plan "${plan.pla_name}" activada con éxito!`;
          this.loadApplicationsAndSubscriptions();
          setTimeout(() => {
            this.closeSubscribeModal();
            this.cdr.detectChanges();
          }, 2000);
        } else {
          this.subscriptionErrorMsg = res.message || 'No se pudo activar la suscripción.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.subscribingPlanUuid = null;
        this.subscriptionErrorMsg = err.error?.message || err.message || 'Error de conexión al activar suscripción.';
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * @description Detecta si la URL incluye parámetros `subscribe` o `app` (ej. cuando se redirige desde un satélite)
   * y abre automáticamente el modal de contratación para la aplicación indicada si no cuenta con acceso activo.
   *
   * @param explicitTarget Código o UUID explícito recibido por reactividad de queryParams.
   */
  private checkAutoOpenSubscription(explicitTarget?: string): void {
    const targetParam = explicitTarget || this.route.snapshot.queryParamMap.get('subscribe') || this.route.snapshot.queryParamMap.get('app');
    if (!targetParam) return;

    const normalized = targetParam.toLowerCase().trim();
    const targetApp = this.launcherApps.find(
      (app) =>
        (app.app_cod && app.app_cod.toLowerCase() === normalized) ||
        (app.app_uuid && app.app_uuid.toLowerCase() === normalized) ||
        (app.name && app.name.toLowerCase() === normalized) ||
        (app.id && app.id.toLowerCase() === normalized)
    );

    if (targetApp && !targetApp.hasAccess && !this.isSubscribeModalOpen) {
      console.log(`[Launcher SSO] Parámetro detectado en URL (${targetParam}). Abriendo modal de suscripción para: ${targetApp.name}`);
      this.openSubscribeModal(targetApp);
    }
  }

  /**
   * @description Redirige al usuario hacia la pestaña de suscripciones para contratar planes en apps bloqueadas.
   */
  public goToSubscriptions(): void {
    this.router.navigate(['/user/backoffice-suite/subscriptions']);
  }
}
