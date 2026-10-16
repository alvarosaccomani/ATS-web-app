import { Component, OnInit, ChangeDetectorRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CompaniesService } from '../../core/services/companies.service';
import { SubscriptionsService, SubscriptionItem } from '../../core/services/subscriptions.service';
import { TransactionsService, TransactionItem } from '../../core/services/transactions.service';
import { ApplicationsService } from '../../core/services/applications.service';
import { PlansService } from '../../core/services/plans.service';

import { ActivatedRoute } from '@angular/router';

/**
 * @description Componente para la administración de suscripciones, renovaciones y facturación en ATS.
 * Reacciona al cambio de empresa activa (Tenant) mediante Angular Signals, permitiendo la contratación
 * de nuevos módulos satélites, conmutación de débitos automáticos y visualización del libro de transacciones.
 */
@Component({
  selector: 'app-subscriptions-tab',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './subscriptions-tab.component.html',
  styleUrl: './subscriptions-tab.component.scss',
})
export class SubscriptionsTabComponent implements OnInit {
  /** @description Listado de suscripciones activas del tenant o usuario en sesión. */
  public activeSubscriptions: SubscriptionItem[] = [];
  /** @description Indicador de carga de suscripciones. */
  public loadingSubscriptions = false;
  /** @description Historial de movimientos financieros y pagos del suscriptor. */
  public userTransactions: TransactionItem[] = [];
  /** @description Indicador de carga de transacciones. */
  public loadingTransactions = false;

  // Propiedades para Modal de Alta de Suscripción
  /** @description Controla la visibilidad del modal de contratación de planes. */
  public subscribeModalOpen = false;
  /** @description Formulario reactivo para alta y pago de suscripción. */
  public subscribeForm!: FormGroup;
  /** @description Aplicaciones habilitadas para contratación. */
  public applicationsList: any[] = [];
  /** @description Planes comerciales disponibles para la aplicación seleccionada. */
  public availablePlans: any[] = [];
  /** @description Indicador de carga de aplicaciones. */
  public loadingApps = false;
  /** @description Indicador de carga de planes. */
  public loadingPlans = false;
  /** @description Indicador de procesamiento del pago/suscripción. */
  public loadingSubscribe = false;
  /** @description Mensaje de error para el modal de suscripción. */
  public subscribeError = '';
  /** @description Mensaje de confirmación de contratación exitosa. */
  public subscribeSuccess = '';

  constructor(
    public _authService: AuthService,
    public _companiesService: CompaniesService,
    private _subscriptionsService: SubscriptionsService,
    private _transactionsService: TransactionsService,
    private _applicationsService: ApplicationsService,
    private _plansService: PlansService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    this.initSubscribeForm();

    // Escuchar cambios reactivos en la empresa activa usando Angular Signals
    effect(() => {
      const activeCmp = this._companiesService.activeCompany();
      this.loadSubscriptions();
      this.loadTransactions();
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const targetCmpUuid = params['cmp_uuid'];
      if (targetCmpUuid) {
        this._companiesService.getCompanyById(targetCmpUuid).subscribe({
          next: (res: any) => {
            if (res.success && res.data) {
              this._companiesService.setActiveCompany(res.data);
            }
          }
        });
      }
    });

    this.loadSubscriptions();
    this.loadTransactions();
  }

  private initSubscribeForm(): void {
    const activeCmp = this._companiesService.activeCompany();
    this.subscribeForm = this.fb.group({
      app_uuid: ['', [Validators.required]],
      pla_uuid: ['', [Validators.required]],
      cmp_uuid: [activeCmp?.cmp_uuid || '', [Validators.required]],
      subscriber_type: ['COMPANY', [Validators.required]]
    });
  }

  public openSubscribeModal(): void {
    this.subscribeModalOpen = true;
    this.subscribeError = '';
    this.subscribeSuccess = '';
    const activeCmp = this._companiesService.activeCompany();
    this.subscribeForm.reset({
      app_uuid: '',
      pla_uuid: '',
      cmp_uuid: activeCmp?.cmp_uuid || '',
      subscriber_type: 'COMPANY'
    });
    this.availablePlans = [];
    this.loadApplications();
    this.cdr.detectChanges();
  }

  public closeSubscribeModal(): void {
    this.subscribeModalOpen = false;
    this.cdr.detectChanges();
  }

  public loadApplications(): void {
    this.loadingApps = true;
    this.cdr.detectChanges();
    this._applicationsService.getApplications().subscribe({
      next: (res: any) => {
        this.loadingApps = false;
        this.applicationsList = (res.data || []).filter((app: any) => app.app_active);
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingApps = false;
        this.cdr.detectChanges();
      }
    });
  }

  public onAppChange(event: any): void {
    const selectedAppUuid = event.target.value;
    const selectedApp = this.applicationsList.find(a => a.app_uuid === selectedAppUuid);
    this.availablePlans = [];
    this.subscribeForm.patchValue({ pla_uuid: '' });

    if (selectedApp?.app_cod) {
      this.loadingPlans = true;
      this.cdr.detectChanges();
      this._plansService.getPlansByAppCod(selectedApp.app_cod).subscribe({
        next: (res: any) => {
          this.loadingPlans = false;
          const currentType = this.subscribeForm.get('subscriber_type')?.value || 'COMPANY';
          this.availablePlans = (res.data || []).filter((p: any) => p.pla_active && (!p.pla_subscribertype || p.pla_subscribertype === currentType));
          this.cdr.detectChanges();
        },
        error: () => {
          this.loadingPlans = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  public submitSubscription(): void {
    this.subscribeError = '';
    this.subscribeSuccess = '';

    if (this.subscribeForm.invalid) {
      return;
    }

    this.loadingSubscribe = true;
    this.cdr.detectChanges();

    const formVal = this.subscribeForm.value;
    const selectedApp = this.applicationsList.find(a => a.app_uuid === formVal.app_uuid);

    if (selectedApp?.app_cod) {
      this._subscriptionsService.subscribeNatively({
        app_cod: selectedApp.app_cod,
        pla_uuid: formVal.pla_uuid,
        subscriber_type: formVal.subscriber_type,
        subscriber_id: formVal.cmp_uuid
      }).subscribe({
        next: () => {
          this.loadingSubscribe = false;
          this.subscribeSuccess = 'Suscripción dada de alta exitosamente.';
          this.loadSubscriptions();
          this.cdr.detectChanges();
          setTimeout(() => {
            this.closeSubscribeModal();
          }, 1200);
        },
        error: (err: any) => {
          this.loadingSubscribe = false;
          this.subscribeError = err.error?.message || 'Error al procesar la suscripción.';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.loadingSubscribe = false;
      this.subscribeError = 'Aplicación no válida.';
      this.cdr.detectChanges();
    }
  }

  public loadSubscriptions(): void {
    this.loadingSubscriptions = true;
    this.cdr.detectChanges();
    const activeCmp = this._companiesService.activeCompany();
    const user = this._authService.currentUser();

    if (activeCmp?.cmp_uuid) {
      this._subscriptionsService.getSubscriptionsBySubscriber('COMPANY', activeCmp.cmp_uuid).subscribe({
        next: (response: any) => {
          this.loadingSubscriptions = false;
          this.activeSubscriptions = response.data || [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.loadingSubscriptions = false;
          this.cdr.detectChanges();
        }
      });
    } else if (user?.usr_uuid) {
      this._subscriptionsService.getSubscriptionsBySubscriber('USER', user.usr_uuid).subscribe({
        next: (response: any) => {
          this.loadingSubscriptions = false;
          this.activeSubscriptions = response.data || [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.loadingSubscriptions = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.loadingSubscriptions = false;
      this.cdr.detectChanges();
    }
  }

  public loadTransactions(): void {
    this.loadingTransactions = true;
    this.cdr.detectChanges();
    const activeCmp = this._companiesService.activeCompany();
    const user = this._authService.currentUser();

    if (activeCmp?.cmp_uuid) {
      this._transactionsService.getTransactionsBySubscriber('COMPANY', activeCmp.cmp_uuid).subscribe({
        next: (response: any) => {
          this.loadingTransactions = false;
          this.userTransactions = response.data || [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.loadingTransactions = false;
          this.cdr.detectChanges();
        }
      });
    } else if (user?.usr_uuid) {
      this._transactionsService.getTransactionsBySubscriber('USER', user.usr_uuid).subscribe({
        next: (response: any) => {
          this.loadingTransactions = false;
          this.userTransactions = response.data || [];
          this.cdr.detectChanges();
        },
        error: () => {
          this.loadingTransactions = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.loadingTransactions = false;
      this.cdr.detectChanges();
    }
  }
}
