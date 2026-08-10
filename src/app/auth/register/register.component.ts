import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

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
  registerForm!: FormGroup;
  submitted = false;
  successMessage = '';
  errorMessage = '';
  loading = false;

  // Estados para feedback visual de disponibilidad en tiempo real
  nickChecking = false;
  nickExists = false;
  emailChecking = false;
  emailExists = false;

  // Estados para feedback visual de contraseña
  showPassword = false;
  hasUpperCase = false;
  hasLowerCase = false;
  hasNumber = false;
  hasSpecialChar = false;
  isValidLength = false;
  progressWidth = 0;
  barColor = '#dc3545';
  isFocused = false;

  constructor(
    private fb: FormBuilder,
    private _authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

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

  public togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  public onFocus(): void {
    this.isFocused = true;
  }

  public onBlur(): void {
    this.isFocused = false;
  }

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

  // Validador personalizado para la fuerza de la contraseña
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

  // Validador personalizado para comprobar que las contraseñas coinciden
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('usr_password');
    const confirmPassword = control.get('usr_confirm_password');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  // Verifica disponibilidad de nick en el blur del input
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

  // Verifica disponibilidad de email en el blur del input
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

  // Envía el formulario de registro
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
