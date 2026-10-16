import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApplicationsService } from '../../core/services/applications.service';
import { TypeApplicationsService } from '../../core/services/type-applications.service';
import { RolesService } from '../../core/services/roles.service';
import { ApplicationResponsiblesService } from '../../core/services/application-responsibles.service';
import { UsersService } from '../../core/services/users.service';
import { PlansService } from '../../core/services/plans.service';

/**
 * @description Componente para la administración general del catálogo de Aplicaciones Satélites.
 * Gestiona el alta, edición y baja de apps, la configuración de parámetros y endpoints,
 * la asignación de responsables técnicos y el modelado de planes comerciales y suscripciones.
 */
@Component({
  selector: 'app-applications-tab',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './applications-tab.component.html',
  styleUrl: './applications-tab.component.scss',
})
export class ApplicationsTabComponent implements OnInit {
  // ABM de Aplicaciones
  /** @description Listado de aplicaciones registradas en la base central de ATS. */
  public applicationsList: any[] = [];
  /** @description Indicador de carga durante la consulta de aplicaciones. */
  public loadingApplicationsList = false;
  /** @description Modo de vista activo: 'list' (grilla/tabla), 'edit' (edición) o 'create' (nueva app). */
  public appsViewMode: 'list' | 'edit' | 'create' = 'list';
  /** @description Aplicación seleccionada actualmente para edición o administración de dependencias. */
  public selectedApp: any | null = null;
  /** @description Formulario reactivo para alta y edición de aplicaciones. */
  public appForm!: FormGroup;
  /** @description Catálogo de tipos de aplicación disponibles para clasificar el software. */
  public typeApplicationsList: any[] = [];
  /** @description Indicador de carga de tipos de aplicación. */
  public loadingTypeApps = false;

  /** @description Indicador de proceso de guardado de aplicación. */
  public loadingSave = false;
  /** @description Bandera de envío del formulario de aplicación. */
  public submitted = false;
  /** @description Mensaje de error para feedback visual. */
  public errorMessage = '';
  /** @description Mensaje de éxito temporal. */
  public successMessage = '';

  // Gestión de Responsables (Sysadmin Only)
  /** @description Aplicación sobre la cual se están administrando los responsables técnicos. */
  public selectedAppForResponsibles: any | null = null;
  /** @description Listado de usuarios responsables asignados a la aplicación. */
  public responsiblesList: any[] = [];
  /** @description Indicador de carga de la lista de responsables. */
  public loadingResponsibles = false;
  /** @description Nómina de usuarios del sistema disponibles para asignar como responsables. */
  public usersList: any[] = [];
  /** @description Catálogo de roles técnicos disponibles. */
  public rolesList: any[] = [];
  /** @description Formulario reactivo para asignación de nuevos responsables. */
  public responsibleForm!: FormGroup;
  /** @description Indicador de proceso en acciones sobre responsables. */
  public loadingResponsibleAction = false;
  /** @description Mensaje de error para el módulo de responsables. */
  public responsibleErrorMessage = '';
  /** @description Mensaje de éxito para el módulo de responsables. */
  public responsibleSuccessMessage = '';

  // Gestión de Planes (Sysadmin / App Manager)
  /** @description Aplicación sobre la cual se gestionan los planes comerciales. */
  public selectedAppForPlans: any | null = null;
  /** @description Lista de planes asociados a la aplicación. */
  public plansList: any[] = [];
  /** @description Indicador de carga de planes. */
  public loadingPlans = false;
  /** @description Formulario reactivo para alta y modificación de planes. */
  public planForm!: FormGroup;
  /** @description Plan en proceso de edición o null si es creación. */
  public editingPlan: any | null = null;
  /** @description Indicador de guardado del formulario de planes. */
  public loadingPlanSave = false;
  /** @description Mensaje de error para el módulo de planes. */
  public planErrorMessage = '';
  /** @description Mensaje de éxito para el módulo de planes. */
  public planSuccessMessage = '';

  constructor(
    public _authService: AuthService,
    private _applicationsService: ApplicationsService,
    private _typeApplicationsService: TypeApplicationsService,
    private _rolesService: RolesService,
    private _appResponsiblesService: ApplicationResponsiblesService,
    private _usersService: UsersService,
    private _plansService: PlansService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadAppsCatalog();
    this.loadTypeApplications();
  }

  private initForm(): void {
    this.appForm = this.fb.group({
      app_cod: ['', [Validators.required]],
      app_name: ['', [Validators.required]],
      tapp_uuid: ['', [Validators.required]],
      app_description: ['', [Validators.required]],
      app_dbname: ['', [Validators.required]],
      app_url: ['', [Validators.required]],
      app_hasaccess: [true],
      app_active: [true],
      allow_user_sub: [true],
      allow_company_sub: [true]
    });

    this.responsibleForm = this.fb.group({
      usr_uuid: ['', [Validators.required]],
      rol_uuid: ['', [Validators.required]]
    });

    this.planForm = this.fb.group({
      pla_cod: ['', [Validators.required]],
      pla_name: ['', [Validators.required]],
      pla_description: [''],
      pla_price: [0, [Validators.required, Validators.min(0)]],
      pla_currency: ['USD', [Validators.required]],
      pla_billingcycle: ['MONTHLY', [Validators.required]],
      pla_pricingtype: ['RECURRING'],
      pla_subscribertype: ['COMPANY', [Validators.required]],
      pla_active: [true]
    });
  }

  public loadAppsCatalog(): void {
    this.loadingApplicationsList = true;
    this._applicationsService.getApplications().subscribe({
      next: (response: any) => {
        this.loadingApplicationsList = false;
        this.applicationsList = response.data || [];
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingApplicationsList = false;
        this.cdr.detectChanges();
      }
    });
  }

  public loadTypeApplications(): void {
    this.loadingTypeApps = true;
    this._typeApplicationsService.getTypeApplications().subscribe({
      next: (response: any) => {
        this.loadingTypeApps = false;
        this.typeApplicationsList = response.data || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingTypeApps = false;
        this.cdr.detectChanges();
      }
    });
  }

  public enterCreateAppMode(): void {
    this.selectedApp = null;
    this.appsViewMode = 'create';
    this.submitted = false;
    this.errorMessage = '';
    this.successMessage = '';
    this.appForm.reset({
      app_hasaccess: true,
      app_active: true,
      allow_user_sub: true,
      allow_company_sub: true
    });
    this.cdr.detectChanges();
  }

  public enterEditAppMode(app: any): void {
    this.selectedApp = app;
    this.appsViewMode = 'edit';
    this.submitted = false;
    this.errorMessage = '';
    this.successMessage = '';
    const allowedTypesStr = app.app_allowedsubscribertypes || 'USER,COMPANY';
    const allowedTypes = allowedTypesStr.split(',').map((s: string) => s.trim());

    this.appForm.patchValue({
      app_cod: app.app_cod,
      app_name: app.app_name,
      tapp_uuid: app.tapp_uuid || '',
      app_description: app.app_description,
      app_dbname: app.app_dbname,
      app_url: app.app_url,
      app_hasaccess: !!app.app_hasaccess,
      app_active: !!app.app_active,
      allow_user_sub: allowedTypes.includes('USER'),
      allow_company_sub: allowedTypes.includes('COMPANY')
    });
    this.cdr.detectChanges();
  }

  public exitAppMode(): void {
    this.selectedApp = null;
    this.appsViewMode = 'list';
    this.appForm.reset();
    this.cdr.detectChanges();
  }

  public saveApplication(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.appForm.invalid) {
      return;
    }

    const formVal = this.appForm.value;
    const types: string[] = [];
    if (formVal.allow_user_sub) types.push('USER');
    if (formVal.allow_company_sub) types.push('COMPANY');
    const app_allowedsubscribertypes = types.length > 0 ? types.join(',') : 'USER,COMPANY';

    const payload = {
      app_cod: formVal.app_cod,
      app_name: formVal.app_name,
      tapp_uuid: formVal.tapp_uuid,
      app_description: formVal.app_description,
      app_dbname: formVal.app_dbname,
      app_url: formVal.app_url,
      app_hasaccess: formVal.app_hasaccess,
      app_active: formVal.app_active,
      app_allowedsubscribertypes
    };

    this.loadingSave = true;
    this.cdr.detectChanges();
    if (this.appsViewMode === 'create') {
      this._applicationsService.saveApplication(payload).subscribe({
        next: () => {
          this.loadingSave = false;
          this.successMessage = 'Aplicación creada con éxito.';
          this.loadAppsCatalog();
          this.cdr.detectChanges();
          setTimeout(() => this.exitAppMode(), 1500);
        },
        error: (err: any) => {
          this.loadingSave = false;
          this.errorMessage = err.error?.error || err.error?.message || 'Error al crear la aplicación.';
          this.cdr.detectChanges();
        }
      });
    } else if (this.appsViewMode === 'edit' && this.selectedApp) {
      this._applicationsService.updateApplication(this.selectedApp.app_uuid, payload).subscribe({
        next: () => {
          this.loadingSave = false;
          this.successMessage = 'Aplicación actualizada con éxito.';
          this.loadAppsCatalog();
          this.cdr.detectChanges();
          setTimeout(() => this.exitAppMode(), 1500);
        },
        error: (err: any) => {
          this.loadingSave = false;
          this.errorMessage = err.error?.error || err.error?.message || 'Error al actualizar la aplicación.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  public deleteApplication(app_uuid: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta aplicación del catálogo?')) {
      this._applicationsService.deleteApplication(app_uuid).subscribe({
        next: () => {
          this.loadAppsCatalog();
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'No se pudo eliminar la aplicación seleccionada.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  // --- MÉTODOS GESTIÓN DE RESPONSABLES ---
  public openResponsiblesManager(app: any): void {
    this.selectedAppForResponsibles = app;
    this.responsibleErrorMessage = '';
    this.responsibleSuccessMessage = '';
    this.responsibleForm.reset({
      usr_uuid: '',
      rol_uuid: ''
    });
    this.loadResponsiblesForApp(app.app_uuid);
    this.loadUsersCatalog();
    this.loadRolesCatalog();
    this.cdr.detectChanges();
  }

  public closeResponsiblesManager(): void {
    this.selectedAppForResponsibles = null;
    this.cdr.detectChanges();
  }

  public loadResponsiblesForApp(app_uuid: string): void {
    this.loadingResponsibles = true;
    this.cdr.detectChanges();
    this._appResponsiblesService.getResponsibles(app_uuid).subscribe({
      next: (response: any) => {
        this.responsiblesList = response.data || [];
        this.loadingResponsibles = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingResponsibles = false;
        this.responsibleErrorMessage = 'Error al cargar los responsables.';
        this.cdr.detectChanges();
      }
    });
  }

  public loadUsersCatalog(): void {
    if (this.usersList.length > 0) return;
    this._usersService.getUsers().subscribe({
      next: (response: any) => {
        this.usersList = response.data?.rows || response.data || [];
        this.cdr.detectChanges();
      }
    });
  }

  public loadRolesCatalog(): void {
    if (this.rolesList.length > 0) return;
    this._rolesService.getRoles().subscribe({
      next: (response: any) => {
        this.rolesList = response.data || [];
        this.cdr.detectChanges();
      }
    });
  }

  public assignResponsible(): void {
    this.responsibleErrorMessage = '';
    this.responsibleSuccessMessage = '';

    if (this.responsibleForm.invalid || !this.selectedAppForResponsibles) {
      return;
    }

    this.loadingResponsibleAction = true;
    this.cdr.detectChanges();

    const { usr_uuid, rol_uuid } = this.responsibleForm.value;
    const app_uuid = this.selectedAppForResponsibles.app_uuid;

    this._appResponsiblesService.assignResponsible(app_uuid, usr_uuid, rol_uuid).subscribe({
      next: (response: any) => {
        this.loadingResponsibleAction = false;
        this.responsibleSuccessMessage = 'Responsable asignado con éxito.';
        this.loadResponsiblesForApp(app_uuid);
        this.responsibleForm.reset({
          usr_uuid: '',
          rol_uuid: ''
        });
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingResponsibleAction = false;
        this.responsibleErrorMessage = err.error?.message || 'Error al asignar el responsable.';
        this.cdr.detectChanges();
      }
    });
  }

  public removeResponsible(appres_uuid: string): void {
    if (confirm('¿Estás seguro de que deseas quitar este responsable del soporte de la aplicación?')) {
      this.loadingResponsibleAction = true;
      this.cdr.detectChanges();
      this._appResponsiblesService.removeResponsible(appres_uuid).subscribe({
        next: () => {
          this.loadingResponsibleAction = false;
          this.responsibleSuccessMessage = 'Responsable desvinculado con éxito.';
          if (this.selectedAppForResponsibles) {
            this.loadResponsiblesForApp(this.selectedAppForResponsibles.app_uuid);
          }
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.loadingResponsibleAction = false;
          this.responsibleErrorMessage = err.error?.message || 'Error al quitar el responsable.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  // --- MÉTODOS GESTIÓN DE PLANES ---
  public openPlansManager(app: any): void {
    this.selectedAppForPlans = app;
    this.planErrorMessage = '';
    this.planSuccessMessage = '';
    this.editingPlan = null;
    this.resetPlanForm();
    this.loadPlansForApp(app.app_cod);
    this.cdr.detectChanges();
  }

  public closePlansManager(): void {
    this.selectedAppForPlans = null;
    this.editingPlan = null;
    this.resetPlanForm();
    this.cdr.detectChanges();
  }

  public cancelEditPlan(): void {
    this.resetPlanForm();
    this.cdr.detectChanges();
  }

  public allowedTypesForSelectedApp(): string[] {
    const str = this.selectedAppForPlans?.app_allowedsubscribertypes || 'USER,COMPANY';
    const list = str.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
    return list.length > 0 ? list : ['USER', 'COMPANY'];
  }

  public resetPlanForm(): void {
    this.editingPlan = null;
    const allowed = this.allowedTypesForSelectedApp();
    const defaultSubtype = allowed.includes('COMPANY') ? 'COMPANY' : (allowed[0] || 'USER');

    this.planForm.reset({
      pla_cod: '',
      pla_name: '',
      pla_description: '',
      pla_price: 0,
      pla_currency: 'USD',
      pla_billingcycle: 'MONTHLY',
      pla_pricingtype: 'RECURRING',
      pla_subscribertype: defaultSubtype,
      pla_active: true
    });
  }

  public loadPlansForApp(app_cod: string): void {
    this.loadingPlans = true;
    this.cdr.detectChanges();
    this._plansService.getPlansByAppCod(app_cod).subscribe({
      next: (response: any) => {
        this.plansList = response.data || [];
        this.loadingPlans = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingPlans = false;
        this.planErrorMessage = 'Error al cargar los planes de la aplicación.';
        this.cdr.detectChanges();
      }
    });
  }

  public editPlan(plan: any): void {
    this.editingPlan = plan;
    this.planErrorMessage = '';
    this.planSuccessMessage = '';
    this.planForm.patchValue({
      pla_cod: plan.pla_cod,
      pla_name: plan.pla_name,
      pla_description: plan.pla_description || '',
      pla_price: plan.pla_price,
      pla_currency: plan.pla_currency || 'USD',
      pla_billingcycle: plan.pla_billingcycle || 'MONTHLY',
      pla_pricingtype: plan.pla_pricingtype || 'RECURRING',
      pla_subscribertype: plan.pla_subscribertype || 'COMPANY',
      pla_active: !!plan.pla_active
    });
    this.cdr.detectChanges();
  }

  public savePlan(): void {
    this.planErrorMessage = '';
    this.planSuccessMessage = '';

    if (this.planForm.invalid || !this.selectedAppForPlans) {
      return;
    }

    this.loadingPlanSave = true;
    this.cdr.detectChanges();

    const planData = {
      ...this.planForm.value,
      app_uuid: this.selectedAppForPlans.app_uuid
    };

    if (this.editingPlan) {
      this._plansService.updatePlan(this.editingPlan.pla_uuid, planData).subscribe({
        next: () => {
          this.loadingPlanSave = false;
          this.planSuccessMessage = 'Plan actualizado con éxito.';
          this.resetPlanForm();
          this.loadPlansForApp(this.selectedAppForPlans.app_cod);
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.loadingPlanSave = false;
          this.planErrorMessage = err.error?.message || 'Error al actualizar el plan.';
          this.cdr.detectChanges();
        }
      });
    } else {
      this._plansService.savePlan(planData).subscribe({
        next: () => {
          this.loadingPlanSave = false;
          this.planSuccessMessage = 'Plan creado con éxito.';
          this.resetPlanForm();
          this.loadPlansForApp(this.selectedAppForPlans.app_cod);
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.loadingPlanSave = false;
          this.planErrorMessage = err.error?.message || 'Error al crear el plan.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  public deletePlan(pla_uuid: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar este plan de suscripción?')) {
      this.loadingPlanSave = true;
      this.cdr.detectChanges();
      this._plansService.deletePlan(pla_uuid).subscribe({
        next: () => {
          this.loadingPlanSave = false;
          this.planSuccessMessage = 'Plan eliminado con éxito.';
          if (this.selectedAppForPlans) {
            this.loadPlansForApp(this.selectedAppForPlans.app_cod);
          }
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.loadingPlanSave = false;
          this.planErrorMessage = err.error?.message || 'Error al eliminar el plan.';
          this.cdr.detectChanges();
        }
      });
    }
  }
}
