import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * @description Componente de inicio de sesión de ATS.
 * Permite la autenticación con credenciales locales o la generación y delegación
 * de tokens Single Sign-On (SSO) cuando se accede con parámetros de redirección hacia aplicaciones satélites.
 */
@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  /** @description Formulario reactivo para captura y validación de credenciales. */
  loginForm!: FormGroup;
  /** @description Indica si el formulario fue enviado para activar mensajes de validación. */
  submitted = false;
  /** @description Mensaje de error retornado por la API o generado por validaciones locales. */
  errorMessage = '';
  /** @description Indicador de carga durante la autenticación para mostrar spinner y bloquear botón. */
  loading = false;

  /**
   * @description Constructor del componente de login.
   * @param fb Constructor de formularios FormBuilder.
   * @param authService Servicio central de autenticación y SSO.
   * @param router Enrutador de Angular para navegación post-login.
   * @param route Instantánea de la ruta activa para capturar query params (redirect, app_cod).
   */
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  /**
   * @description Inicializa el formulario al cargar el componente.
   */
  ngOnInit(): void {
    this.initForm();
  }

  /**
   * @description Define la estructura y reglas de validación del formulario reactivo de login.
   * @private
   */
  private initForm(): void {
    this.loginForm = this.fb.group({
      usr_user: ['', [Validators.required]],
      usr_password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  /**
   * @description Procesa el envío del formulario de login.
   * Si existen parámetros `redirect` y `app_cod`, resuelve el SSO satélite y redirige al usuario;
   * de lo contrario, navega hacia el backoffice suite (`/user/backoffice-suite`).
   */
  public onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    const credentials = this.loginForm.value;

    this.authService.login(credentials).subscribe({
      next: (res) => {
        const redirectUrl = this.route.snapshot.queryParamMap.get('redirect');
        const appCod = this.route.snapshot.queryParamMap.get('app_cod');

        if (redirectUrl && appCod) {
          // Obtener configuración de la aplicación para extraer su app_uuid
          this.authService.getAppConfig(appCod).subscribe({
            next: (configRes) => {
              if (configRes.success && configRes.app_uuid) {
                // Generar token SSO para esa aplicación
                this.authService.getSSOToken(configRes.app_uuid).subscribe({
                  next: (tokenRes) => {
                    this.loading = false;
                    if (tokenRes.success && tokenRes.data?.token) {
                      // Redirigir al callback SSO del satélite
                      window.location.href = `${redirectUrl}?token=${tokenRes.data.token}`;
                    } else {
                      this.router.navigate(['/user/backoffice-suite']);
                    }
                  },
                  error: (err) => {
                    this.loading = false;
                    console.error('Error al generar token SSO:', err);
                    this.router.navigate(['/user/backoffice-suite']);
                  }
                });
              } else {
                this.loading = false;
                this.router.navigate(['/user/backoffice-suite']);
              }
            },
            error: (err) => {
              this.loading = false;
              console.error('Error al obtener config de app:', err);
              this.router.navigate(['/user/backoffice-suite']);
            }
          });
        } else {
          this.loading = false;
          // Redirigir al dashboard tras un login exitoso
          this.router.navigate(['/user/backoffice-suite']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.error || err.error?.message || 'Usuario o contraseña incorrectos.';
      }
    });
  }
}
