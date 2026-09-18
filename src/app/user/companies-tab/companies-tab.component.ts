import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CompaniesService, CompanyItem } from '../../core/services/companies.service';
import { ApplicationsService } from '../../core/services/applications.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-companies-tab',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './companies-tab.component.html',
  styleUrl: './companies-tab.component.scss'
})
export class CompaniesTabComponent implements OnInit {
  public activeSubTab: 'all' | 'import' = 'all';

  public companies: CompanyItem[] = [];
  public filteredCompanies: CompanyItem[] = [];
  public searchTerm: string = '';
  public loading: boolean = true;
  public errorMessage: string | null = null;
  public successMessage: string | null = null;

  // Modal para Crear / Editar Empresa
  public isCompanyModalOpen = false;
  public isEditing = false;
  public selectedCompanyUuid: string | null = null;
  public loadingSave = false;
  public companyForm: FormGroup;

  // Modal para Administrar Usuarios Asociados
  public isUsersModalOpen = false;
  public selectedCompanyForUsers: CompanyItem | null = null;
  public companyUserRelations: any[] = [];
  public systemUsers: any[] = [];
  public loadingUserRelations = false;
  public addUserForm: FormGroup;
  public userRelationErrorMessage: string | null = null;
  public availableUsersSearchTerm: string = '';
  public selectedRoleForAdd: string = 'MEMBER';
  public usersSubTab: 'system' | 'remote' = 'system';
  public selectedSatelliteAppForUsers: string = '';
  public remoteUsers: any[] = [];
  public loadingRemoteUsers: boolean = false;
  public importingUserMap: { [key: string]: boolean } = {};

  // --- IMPORTACIÓN DESDE APPS SATÉLITES ---
  public satelliteApps: any[] = [];
  public selectedAppUuid: string = '';
  public loadingRemoteCompanies = false;
  public remoteCompanies: any[] = [];
  public importingMap: { [key: string]: boolean } = {};

  constructor(
    public _companiesService: CompaniesService,
    private _applicationsService: ApplicationsService,
    public _authService: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.companyForm = this.fb.group({
      cmp_cod: ['', [Validators.required]],
      cmp_name: ['', [Validators.required]],
      cmp_cuit: [''],
      cmp_address: [''],
      cmp_phone: [''],
      cmp_email: ['', [Validators.email]],
      cmp_description: [''],
      cmp_active: [true]
    });

    this.addUserForm = this.fb.group({
      usr_uuid: ['', [Validators.required]],
      usrcmp_role: ['MEMBER', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadCompanies();
    this.loadSystemUsers();
    this.loadSatelliteApps();
  }

  public setSubTab(tab: 'all' | 'import'): void {
    this.activeSubTab = tab;
  }

  public loadCompanies(): void {
    this.loading = true;
    this.errorMessage = null;

    this._companiesService.getCompanies().subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.success && Array.isArray(res.data)) {
          this.companies = res.data;
          this.filterCompanies();
        } else {
          this.errorMessage = res.message || 'No se pudieron cargar las empresas.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMessage = err.error?.message || err.message || 'Error de conexión al cargar empresas.';
        this.cdr.detectChanges();
      }
    });
  }

  public filterCompanies(): void {
    if (!this.searchTerm.trim()) {
      this.filteredCompanies = [...this.companies];
      return;
    }
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredCompanies = this.companies.filter(c =>
      (c.cmp_cod && c.cmp_cod.toLowerCase().includes(term)) ||
      (c.cmp_name && c.cmp_name.toLowerCase().includes(term)) ||
      (c.cmp_cuit && c.cmp_cuit.toLowerCase().includes(term)) ||
      (c.cmp_email && c.cmp_email.toLowerCase().includes(term))
    );
  }

  public openCreateModal(): void {
    this.isEditing = false;
    this.selectedCompanyUuid = null;
    this.companyForm.reset({
      cmp_cod: '',
      cmp_name: '',
      cmp_cuit: '',
      cmp_address: '',
      cmp_phone: '',
      cmp_email: '',
      cmp_description: '',
      cmp_active: true
    });
    this.isCompanyModalOpen = true;
  }

  public openEditModal(company: CompanyItem): void {
    this.isEditing = true;
    this.selectedCompanyUuid = company.cmp_uuid;
    this.companyForm.patchValue({
      cmp_cod: company.cmp_cod,
      cmp_name: company.cmp_name,
      cmp_cuit: company.cmp_cuit || '',
      cmp_address: company.cmp_address || '',
      cmp_phone: company.cmp_phone || '',
      cmp_email: company.cmp_email || '',
      cmp_description: company.cmp_description || '',
      cmp_active: company.cmp_active ?? true
    });
    this.isCompanyModalOpen = true;
  }

  public closeCompanyModal(): void {
    this.isCompanyModalOpen = false;
    this.companyForm.reset();
  }

  public submitCompanyForm(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }

    this.loadingSave = true;
    const formValue = this.companyForm.value;

    if (this.isEditing && this.selectedCompanyUuid) {
      this._companiesService.updateCompany(this.selectedCompanyUuid, formValue).subscribe({
        next: (res: any) => {
          this.loadingSave = false;
          if (res.success) {
            this.showSuccess('Empresa actualizada correctamente.');
            this.closeCompanyModal();
            this.loadCompanies();
          } else {
            this.errorMessage = res.message || 'No se pudo actualizar la empresa.';
          }
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.loadingSave = false;
          this.errorMessage = err.error?.message || err.message || 'Error al actualizar la empresa.';
          this.cdr.detectChanges();
        }
      });
    } else {
      const user = this._authService.currentUser();
      const payload = {
        ...formValue,
        usr_uuid: user?.usr_uuid
      };

      this._companiesService.saveCompany(payload).subscribe({
        next: (res: any) => {
          this.loadingSave = false;
          if (res.success) {
            this.showSuccess('Empresa creada correctamente.');
            this.closeCompanyModal();
            this.loadCompanies();
          } else {
            this.errorMessage = res.message || 'No se pudo crear la empresa.';
          }
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.loadingSave = false;
          this.errorMessage = err.error?.message || err.message || 'Error al crear la empresa.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  public deleteCompany(company: CompanyItem): void {
    if (!confirm(`¿Estás seguro de eliminar la empresa "${company.cmp_name}" (${company.cmp_cod})? Esta acción es irreversible.`)) {
      return;
    }

    this._companiesService.deleteCompany(company.cmp_uuid).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showSuccess('Empresa eliminada correctamente.');
          this.loadCompanies();
        } else {
          this.errorMessage = res.message || 'No se pudo eliminar la empresa.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || err.message || 'Error al eliminar la empresa.';
        this.cdr.detectChanges();
      }
    });
  }

  // --- GESTIÓN DE USUARIOS VINCULADOS A UNA EMPRESA ---
  public openUsersModal(company: CompanyItem): void {
    this.selectedCompanyForUsers = company;
    this.isUsersModalOpen = true;
    this.usersSubTab = 'system';
    this.loadCompanyUsers(company.cmp_uuid);
    if (this.satelliteApps.length > 0 && !this.selectedSatelliteAppForUsers) {
      this.selectedSatelliteAppForUsers = this.satelliteApps[0].app_uuid;
    }
  }

  public setUsersSubTab(tab: 'system' | 'remote'): void {
    this.usersSubTab = tab;
    if (tab === 'remote' && this.remoteUsers.length === 0 && this.selectedSatelliteAppForUsers) {
      this.fetchRemoteUsers();
    }
  }

  public onSelectUsersAppChange(): void {
    if (this.selectedSatelliteAppForUsers) {
      this.fetchRemoteUsers();
    }
  }

  public fetchRemoteUsers(): void {
    if (!this.selectedSatelliteAppForUsers) return;
    this.loadingRemoteUsers = true;
    this.remoteUsers = [];
    this.cdr.detectChanges();

    this._companiesService.getRemoteUsersByApp(this.selectedSatelliteAppForUsers).subscribe({
      next: (res: any) => {
        this.loadingRemoteUsers = false;
        if (res.success && Array.isArray(res.data)) {
          this.remoteUsers = res.data;
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingRemoteUsers = false;
        console.error('Error al cargar usuarios remotos:', err);
        this.cdr.detectChanges();
      }
    });
  }

  public getRemoteUserMatchStatus(ru: any): { existsInSystem: boolean; isLinked: boolean; systemUser: any } {
    const email = (ru.usr_email || ru.email || '').toLowerCase().trim();
    const uuid = ru.usr_uuid || ru.uuid;

    const systemUser = this.systemUsers.find((u: any) => 
      (email && u.usr_email && u.usr_email.toLowerCase().trim() === email) ||
      (uuid && u.usr_uuid === uuid)
    );

    const existsInSystem = !!systemUser;
    const targetUuid = systemUser ? systemUser.usr_uuid : uuid;
    const isLinked = this.companyUserRelations.some((r: any) => r.usr_uuid === targetUuid);

    return { existsInSystem, isLinked, systemUser };
  }

  public importAndLinkRemoteUser(ru: any): void {
    if (!this.selectedCompanyForUsers) return;

    const status = this.getRemoteUserMatchStatus(ru);
    const key = ru.usr_email || ru.usr_uuid || ru.usr_name;
    this.importingUserMap[key] = true;
    this.userRelationErrorMessage = null;

    if (status.existsInSystem && status.systemUser) {
      this.quickAddUserRelation(status.systemUser.usr_uuid);
      this.importingUserMap[key] = false;
      return;
    }

    const userPayload = {
      usr_uuid: ru.usr_uuid || undefined,
      usr_name: ru.usr_name || ru.name || 'Usuario',
      usr_surname: ru.usr_surname || ru.surname || 'Satélite',
      usr_email: ru.usr_email || ru.email || '',
      usr_phone: ru.usr_phone || ru.phone || '',
      usr_active: true
    };

    this._companiesService.saveUser(userPayload).subscribe({
      next: (res: any) => {
        this.importingUserMap[key] = false;
        if (res.success && res.data) {
          const createdUser = res.data;
          this.showSuccess(`Usuario "${createdUser.usr_name} ${createdUser.usr_surname}" importado a ATS.`);
          this.loadSystemUsers();
          this.quickAddUserRelation(createdUser.usr_uuid);
        } else {
          this.userRelationErrorMessage = res.message || 'No se pudo crear el usuario en ATS.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.importingUserMap[key] = false;
        this.userRelationErrorMessage = err.error?.message || err.message || 'Error al importar usuario en ATS.';
        this.cdr.detectChanges();
      }
    });
  }

  public closeUsersModal(): void {
    this.isUsersModalOpen = false;
    this.selectedCompanyForUsers = null;
    this.companyUserRelations = [];
    this.userRelationErrorMessage = null;
    this.availableUsersSearchTerm = '';
    this.selectedRoleForAdd = 'MEMBER';
    this.addUserForm.reset({
      usr_uuid: '',
      usrcmp_role: 'MEMBER'
    });
  }

  public getUserByUuid(usr_uuid: string): any {
    return this.systemUsers.find((u: any) => u.usr_uuid === usr_uuid) || null;
  }

  public getRelationRole(rel: any): string {
    if (!rel) return 'MEMBER';
    const role = rel.usrcmp_role || rel.role || rel.usrcm_role || rel.usr_role || '';
    return role ? String(role).toUpperCase() : 'MEMBER';
  }

  public getAvailableUsers(): any[] {
    const linkedUserUuids = new Set(this.companyUserRelations.map((r: any) => r.usr_uuid));
    let available = this.systemUsers.filter((u: any) => !linkedUserUuids.has(u.usr_uuid));
    if (this.availableUsersSearchTerm.trim()) {
      const term = this.availableUsersSearchTerm.toLowerCase().trim();
      available = available.filter((u: any) =>
        (u.usr_name && u.usr_name.toLowerCase().includes(term)) ||
        (u.usr_surname && u.usr_surname.toLowerCase().includes(term)) ||
        (u.usr_email && u.usr_email.toLowerCase().includes(term))
      );
    }
    return available;
  }

  public quickAddUserRelation(usr_uuid: string): void {
    if (!this.selectedCompanyForUsers) return;

    const payload = {
      usr_uuid: usr_uuid,
      cmp_uuid: this.selectedCompanyForUsers.cmp_uuid,
      usrcmp_role: this.selectedRoleForAdd || 'MEMBER',
      usrcmp_active: true
    };

    this.userRelationErrorMessage = null;
    this._companiesService.saveUserCompany(payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showSuccess('Usuario vinculado exitosamente.');
          if (this.selectedCompanyForUsers) {
            this.loadCompanyUsers(this.selectedCompanyForUsers.cmp_uuid);
          }
        } else {
          this.userRelationErrorMessage = res.message || 'No se pudo vincular al usuario.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.userRelationErrorMessage = err.error?.message || err.message || 'Error al vincular el usuario.';
        this.cdr.detectChanges();
      }
    });
  }

  public loadCompanyUsers(cmp_uuid: string): void {
    this.loadingUserRelations = true;
    this.userRelationErrorMessage = null;

    this._companiesService.getAllUserCompanies().subscribe({
      next: (res: any) => {
        this.loadingUserRelations = false;
        if (res.success && Array.isArray(res.data)) {
          this.companyUserRelations = res.data.filter((r: any) => r.cmp_uuid === cmp_uuid);
        } else {
          this.companyUserRelations = [];
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingUserRelations = false;
        this.userRelationErrorMessage = 'Error al cargar los miembros de la empresa.';
        this.cdr.detectChanges();
      }
    });
  }

  public loadSystemUsers(): void {
    this._companiesService.getUsers().subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data)) {
          this.systemUsers = res.data;
        }
      },
      error: (err: any) => {
        console.error('Error al cargar lista global de usuarios:', err);
      }
    });
  }

  public submitAddUserRelation(): void {
    if (this.addUserForm.invalid || !this.selectedCompanyForUsers) {
      this.addUserForm.markAllAsTouched();
      return;
    }

    const payload = {
      usr_uuid: this.addUserForm.value.usr_uuid,
      cmp_uuid: this.selectedCompanyForUsers.cmp_uuid,
      usrcmp_role: this.addUserForm.value.usrcmp_role,
      usrcmp_active: true
    };

    this._companiesService.saveUserCompany(payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showSuccess('Usuario vinculado a la empresa.');
          this.addUserForm.reset({ usr_uuid: '', usrcmp_role: 'MEMBER' });
          if (this.selectedCompanyForUsers) {
            this.loadCompanyUsers(this.selectedCompanyForUsers.cmp_uuid);
          }
        } else {
          this.userRelationErrorMessage = res.message || 'No se pudo vincular al usuario.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.userRelationErrorMessage = err.error?.message || err.message || 'Error al vincular el usuario.';
        this.cdr.detectChanges();
      }
    });
  }

  public removeUserRelation(usrcmp_uuid: string): void {
    if (!confirm('¿Eliminar la vinculación de este usuario con la empresa?')) {
      return;
    }

    this._companiesService.deleteUserCompany(usrcmp_uuid).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showSuccess('Vinculación removida.');
          if (this.selectedCompanyForUsers) {
            this.loadCompanyUsers(this.selectedCompanyForUsers.cmp_uuid);
          }
        } else {
          this.userRelationErrorMessage = res.message || 'No se pudo remover el usuario.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.userRelationErrorMessage = err.error?.message || err.message || 'Error al desvincular usuario.';
        this.cdr.detectChanges();
      }
    });
  }

  // --- MÓDULO IMPORTADOR DESDE APPS SATÉLITES ---
  public loadSatelliteApps(): void {
    this._applicationsService.getApplications().subscribe({
      next: (res: any) => {
        if (res.success && Array.isArray(res.data)) {
          // Filtrar únicamente aplicaciones habilitadas para gestión de Empresas (COMPANY)
          this.satelliteApps = res.data.filter((app: any) => {
            const allowedTypes = app.app_allowedsubscribertypes || 'USER,COMPANY';
            return allowedTypes.toUpperCase().includes('COMPANY');
          });

          if (this.satelliteApps.length > 0) {
            if (!this.selectedAppUuid || !this.satelliteApps.some(a => a.app_uuid === this.selectedAppUuid)) {
              this.selectedAppUuid = this.satelliteApps[0].app_uuid;
            }
            this.fetchRemoteCompanies();
          } else {
            this.selectedAppUuid = '';
            this.remoteCompanies = [];
          }
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error al cargar apps satélites:', err);
      }
    });
  }

  public onSelectAppChange(): void {
    if (this.selectedAppUuid) {
      this.fetchRemoteCompanies();
    }
  }

  public fetchRemoteCompanies(): void {
    if (!this.selectedAppUuid) return;

    this.loadingRemoteCompanies = true;
    this.remoteCompanies = [];
    this.cdr.detectChanges();

    this._companiesService.getRemoteCompaniesByApp(this.selectedAppUuid).subscribe({
      next: (res: any) => {
        this.loadingRemoteCompanies = false;
        if (res.success && Array.isArray(res.data)) {
          this.remoteCompanies = res.data;
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingRemoteCompanies = false;
        console.error('Error al obtener empresas remotas:', err);
        this.cdr.detectChanges();
      }
    });
  }

  public importRemoteCompany(remoteCmp: any): void {
    const user = this._authService.currentUser();
    const payload = {
      cmp_uuid: remoteCmp.cmp_uuid,
      cmp_cod: remoteCmp.cmp_cod,
      cmp_name: remoteCmp.cmp_name,
      cmp_cuit: remoteCmp.cmp_cuit || '',
      cmp_email: remoteCmp.cmp_email || '',
      cmp_phone: remoteCmp.cmp_phone || '',
      cmp_description: remoteCmp.cmp_description || '',
      cmp_active: true,
      usr_uuid: user?.usr_uuid
    };

    this.importingMap[remoteCmp.cmp_cod] = true;

    this._companiesService.saveCompany(payload).subscribe({
      next: (res: any) => {
        this.importingMap[remoteCmp.cmp_cod] = false;
        if (res.success) {
          this.showSuccess(`Empresa "${remoteCmp.cmp_name}" importada exitosamente a ATS.`);
          this.loadCompanies();
          this.fetchRemoteCompanies();
        } else {
          this.errorMessage = res.message || 'No se pudo importar la empresa.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.importingMap[remoteCmp.cmp_cod] = false;
        this.errorMessage = err.error?.message || err.message || 'Error al importar empresa.';
        this.cdr.detectChanges();
      }
    });
  }

  private showSuccess(msg: string): void {
    this.successMessage = msg;
    setTimeout(() => {
      this.successMessage = null;
      this.cdr.detectChanges();
    }, 4000);
  }
}
