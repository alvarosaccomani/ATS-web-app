import { Component, OnInit, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApplicationsService } from '../../core/services/applications.service';
import { CompaniesService } from '../../core/services/companies.service';
import { SubscriptionsService, SubscriptionItem } from '../../core/services/subscriptions.service';

export interface LauncherApp {
  id: string;
  app_uuid?: string;
  app_cod?: string;
  name: string;
  type: string;
  description: string;
  dbName: string;
  url: string;
  hasAccess: boolean;
  activePlanName?: string;
  renewsat?: string;
  bkColor?: string | null;
  frColor?: string | null;
}

@Component({
  selector: 'app-launcher-tab',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './launcher-tab.component.html',
  styleUrl: './launcher-tab.component.scss',
})
export class LauncherTabComponent implements OnInit {
  public launcherApps: LauncherApp[] = [];
  public activeSubscriptions: SubscriptionItem[] = [];
  public loadingApps = false;

  constructor(
    public _authService: AuthService,
    public _companiesService: CompaniesService,
    private _applicationsService: ApplicationsService,
    private _subscriptionsService: SubscriptionsService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Escuchar cambios reactivos en la empresa activa usando Angular Signals
    effect(() => {
      const activeCmp = this._companiesService.activeCompany();
      this.loadApplicationsAndSubscriptions();
    });
  }

  ngOnInit(): void {
    this.loadApplicationsAndSubscriptions();
  }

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
      },
      error: (error: any) => {
        this.loadingApps = false;
        console.error('[LauncherTab] Error al cargar catálogo de launcher:', error);
        this.cdr.detectChanges();
      }
    });
  }

  public launchApp(app: LauncherApp): void {
    if (!app.app_uuid) {
      window.open(app.url, '_blank');
      return;
    }

    console.log(`[SSO] Solicitando token de intercambio para la app: ${app.name}`);
    this._authService.getSSOToken(app.app_uuid).subscribe({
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

  public goToSubscriptions(): void {
    this.router.navigate(['/user/backoffice-suite/subscriptions']);
  }
}
