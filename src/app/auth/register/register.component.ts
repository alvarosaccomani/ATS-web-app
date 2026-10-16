import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * @description Componente de registro de nuevos usuarios en ATS.
 * Incorpora validaciones en tiempo real para disponibilidad de nickname y email,
 * cálculo interactivo de robustez de contraseña con barra de progreso y validaciones cruzadas.
 */
@Component({
  selector: 'app-register',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
  /** @description Formulario reactivo para alta y registro de usuario. */
  registerForm!: FormGroup;
  /** @description Indica si el formulario fue intentado enviar para activar mensajes de error. */
  submitted = false;
  /** @description Mensaje de confirmación cuando el registro es exitoso. */
  successMessage = '';
  /** @description Mensaje de fallo devuelto por el backend o validaciones locales. */
  errorMessage = '';
  /** @description Indicador de carga durante la llamada asíncrona de registro. */
  loading = false;

  // Estados para feedback visual de disponibilidad en tiempo real
  /** @description Indicador de comprobación asíncrona de disponibilidad de nickname en progreso. */
  nickChecking = false;
  /** @description Indica si el apodo ya existe en la base de datos de ATS. */
  nickExists = false;
  /** @description Indicador de comprobación en tiempo real de email en progreso. */
  emailChecking = false;
  /** @description Indica si el correo electrónico ya está registrado. */
  emailExists = false;

  // Estados para feedback visual de contraseña
  /** @description Alterna la visibilidad de la contraseña en texto plano. */
  showPassword = false;
  /** @description Cumplimiento del criterio de mayúsculas en la contraseña. */
  hasUpperCase = false;
  /** @description Cumplimiento del criterio de minúsculas en la contraseña. */
  hasLowerCase = false;
  /** @description Cumplimiento del criterio de números en la contraseña. */
  hasNumber = false;
  /** @description Cumplimiento del criterio de caracteres especiales en la contraseña. */
  hasSpecialChar = false;
  /** @description Cumplimiento de longitud mínima (>= 8 caracteres) en la contraseña. */
  isValidLength = false;
  /** @description Porcentaje de completitud (0 a 100) para la barra de fuerza de contraseña. */
  progressWidth = 0;
  /** @description Color hexadecimal reactivo de la barra de progreso (#dc3545, #ffc107, #28a745). */
  barColor = '#dc3545';
  /** @description Determina si el input de contraseña tiene el foco activo. */
  isFocused = false;

  /**
   * @description Constructor del componente de registro.
   * @param fb Constructor de formularios FormBuilder.
   * @param _authService Servicio de autenticación para comprobaciones de nick/email y alta.
   * @param router Router de Angular para redirección posterior al registro exitoso.
   */
  constructor(
    private fb: FormBuilder,
    private _authService: AuthService,
    private router: Router
  ) {}

  /**
   * @description Inicializa el formulario al cargar el componente.
   */
  ngOnInit(): void {
    this.initForm();
  }

  /**
   * @description Define la estructura del formulario reactivo, validadores estándar y personalizados.
   * @private
   */
  private initForm(): void {
    this.registerForm = this.fb.group({
      usr_name: ['', [Validators.required, Validators.minLength(2)]],
      usr_surname: ['', [Validators.required, Validators.minLength(2)]],
      usr_nick: ['', [Validators.required, Validators.minLength(3)]],
      usr_email: ['', [Validators.required, Validators.email]],
      usr_password: ['', [Validators.required, this.passwordStrengthValidator]],
      usr_confirm_password: ['', [Validators.required]],
      // Campos opcionales o con valores por defecto del sistema
      usr_image: [''],
      usr_bio: [''],
      usr_sysadmin: [false]
    }, {
      validators: this.passwordMatchValidator
    });

    // Suscripción reactiva para validar la fuerza de la contraseña en tiempo real
    this.registerForm.get('usr_password')?.valueChanges.subscribe(value => {
      this.validatePassword(value);
    });
  }

  /**
   * @description Alterna entre mostrar u ocultar los caracteres de la contraseña.
   */
  public togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  /**
   * @description Establece el foco activo en el campo de contraseña para mostrar requisitos.
   */
  public onFocus(): void {
    this.isFocused = true;
  }

  /**
   * @description Desactiva el estado de foco del campo de contraseña.
   */
  public onBlur(): void {
    this.isFocused = false;
  }

  /**
   * @description Evalúa cada uno de los 5 criterios de seguridad de contraseña y calcula el ancho y color de la barra.
   * @param value Contraseña ingresada.
   */
  public validatePassword(value: string): void {
    const password = value || '';
    this.hasUpperCase = /[A-Z]/.test(password);
    this.hasLowerCase = /[a-z]/.test(password);
    this.hasNumber = /[0-9]/.test(password);
    this.hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    this.isValidLength = password.length >= 8;

    const totalCriteria = 5;
    const fulfilledCriteria =
      (this.hasUpperCase ? 1 : 0) +
      (this.hasLowerCase ? 1 : 0) +
      (this.hasNumber ? 1 : 0) +
      (this.hasSpecialChar ? 1 : 0) +
      (this.isValidLength ? 1 : 0);

    this.progressWidth = (fulfilledCriteria / totalCriteria) * 100;

    if (this.progressWidth >= 100) {
      this.barColor = '#28a745'; // Verde
    } else if (this.progressWidth >= 60) {
      this.barColor = '#ffc107'; // Amarillo
    } else {
      this.barColor = '#dc3545'; // Rojo
    }
  }

  /**
   * @description Validador personalizado que comprueba que la contraseña cumpla los 5 criterios de robustez.
   * @param control Control de formulario de la contraseña.
   * @returns ValidationErrors con `{ passwordStrength: true }` si no cumple los requisitos, o null si es válida.
   * @private
   */
  private passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    const isValidLength = value.length >= 8;

    const passwordValid = hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isValidLength;
    return !passwordValid ? { passwordStrength: true } : null;
  }

  /**
   * @description Validador cruzado a nivel de FormGroup que verifica la igualdad entre contraseña y su confirmación.
   * @param control Grupo de formulario.
   * @returns ValidationErrors con `{ passwordMismatch: true }` en caso de discrepancia, o null si coinciden.
   * @private
   */
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('usr_password');
    const confirmPassword = control.get('usr_confirm_password');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  /**
   * @description Disparado en el evento `blur` del input de nick para consultar al servidor si el apodo está disponible.
   */
  public onNickBlur(): void {
    const nickControl = this.registerForm.get('usr_nick');
    if (nickControl && nickControl.valid) {
      this.nickChecking = true;
      this._authService.checkNickExist(nickControl.value).subscribe({
        next: (res) => {
          this.nickChecking = false;
          this.nickExists = res.data;
          if (res.data) {
            nickControl.setErrors({ nickTaken: true });
          }
        },
        error: () => {
          this.nickChecking = false;
        }
      });
    }
  }

  /**
   * @description Disparado en el evento `blur` del input de email para verificar disponibilidad de la dirección.
   */
  public onEmailBlur(): void {
    const emailControl = this.registerForm.get('usr_email');
    if (emailControl && emailControl.valid) {
      this.emailChecking = true;
      this._authService.checkEmailExist(emailControl.value).subscribe({
        next: (res) => {
          this.emailChecking = false;
          this.emailExists = res.data;
          if (res.data) {
            emailControl.setErrors({ emailTaken: true });
          }
        },
        error: () => {
          this.emailChecking = false;
        }
      });
    }
  }

  /**
   * @description Envía el formulario para registrar la nueva cuenta en ATS.
   * Despacha la solicitud y tras 3 segundos redirige a `/public/home`.
   */
  public onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    const formValue = { ...this.registerForm.value };
    delete formValue.usr_confirm_password; // El backend no requiere la confirmación

    this._authService.register(formValue).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = '¡Cuenta creada con éxito! Revisa tu email para confirmar tu cuenta.';
        this.registerForm.reset();
        this.submitted = false;
        
        // Redirigir después de 3 segundos
        setTimeout(() => {
          this.router.navigate(['/public/home']);
        }, 3000);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.error || error.error?.message || 'Ocurrió un error al registrar la cuenta.';
      }
    });
  }
}
