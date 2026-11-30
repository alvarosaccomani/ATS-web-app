import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CompaniesService, UserCompanyRelationItem } from '../../core/services/companies.service';

@Component({
  selector: 'app-backoffice-suite',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule
  ],
  templateUrl: './backoffice-suite.component.html',
  styleUrl: './backoffice-suite.component.scss',
})
export class BackofficeSuiteComponent implements OnInit {
  public userCompanies: UserCompanyRelationItem[] = [];
  public isMobileMenuOpen = false;
  public isCompanyDropdownOpen = false;

  public createCompanyModalOpen = false;
  public loadingSaveCompany = false;
  public companyErrorMessage: string | null = null;
  public companyForm: FormGroup;

  constructor(
    public _authService: AuthService,
    public _companiesService: CompaniesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder
  ) {
    this.companyForm = this.fb.group({
      cmp_cod: ['', [Validators.required]],
      cmp_name: ['', [Validators.required]],
      cmp_cuit: [''],
      cmp_address: [''],
      cmp_phone: [''],
      cmp_email: ['', [Validators.email]],
      cmp_description: ['']
    });
  }

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  ngOnInit(): void {
    this.loadUserCompanies();
  }

  public loadUserCompanies(): void {
    const user = this._authService.currentUser();
    if (user?.usr_uuid) {
      this._companiesService.getUserCompanies(user.usr_uuid).subscribe({
        next: (response: any) => {
          if (response.success && Array.isArray(response.data)) {
            this.userCompanies = response.data;
            const currentActive = this._companiesService.activeCompany();

            if (response.data.length === 0) {
              this._companiesService.setActiveCompany(null);
            } else {
              const isCurrentActiveValid = currentActive && response.data.some((item: any) => {
                const cmp = item.company || item;
                return cmp.cmp_uuid === currentActive.cmp_uuid;
              });

              if (!isCurrentActiveValid) {
                const firstCompany = response.data[0].company || response.data[0];
                this._companiesService.setActiveCompany(firstCompany);
              }
            }
            this.cdr.detectChanges();
          }
        },
        error: (error: any) => {
          console.error('Error al cargar empresas del usuario:', error);
        }
      });
    }
  }

  public toggleCompanyDropdown(event: Event): void {
    event.stopPropagation();
    this.isCompanyDropdownOpen = !this.isCompanyDropdownOpen;
  }

  @HostListener('document:click')
  public closeCompanyDropdown(): void {
    this.isCompanyDropdownOpen = false;
  }

  public selectCompany(company: any): void {
    this._companiesService.setActiveCompany(company);
    this.isCompanyDropdownOpen = false;
    this.cdr.detectChanges();
  }

  public openCreateCompanyModal(): void {
    this.isCompanyDropdownOpen = false;
    this.companyForm.reset();
    this.companyErrorMessage = null;
    this.createCompanyModalOpen = true;
    this.closeMobileMenu();
  }

  public closeCreateCompanyModal(): void {
    this.createCompanyModalOpen = false;
    this.companyErrorMessage = null;
  }

  public submitCreateCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }

    this.loadingSaveCompany = true;
    this.companyErrorMessage = null;

    const user = this._authService.currentUser();
    const payload = {
      ...this.companyForm.value,
      usr_uuid: user?.usr_uuid
    };

    this._companiesService.saveCompany(payload).subscribe({
      next: (res: any) => {
        this.loadingSaveCompany = false;
        if (res.success && res.data) {
          const newCompany = res.data;
          this.closeCreateCompanyModal();
          this.loadUserCompanies();
          this._companiesService.setActiveCompany(newCompany);
        } else {
          this.companyErrorMessage = res.message || 'No se pudo registrar la empresa.';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loadingSaveCompany = false;
        this.companyErrorMessage = err.error?.message || err.message || 'Error al registrar la empresa.';
        this.cdr.detectChanges();
      }
    });
  }

  public logout(): void {
    this._companiesService.setActiveCompany(null);
    this._authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
