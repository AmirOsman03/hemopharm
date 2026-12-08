import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideArrowRight,
  LucideCheck,
  LucideCircleAlert,
  LucideDynamicIcon,
  LucideEye,
  LucideEyeOff,
  LucideLoaderCircle,
  LucideLock,
  LucideMail,
  LucideShieldCheck,
} from '@lucide/angular';
import { AuthService } from '../../../infrastructure/auth/auth.service';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, LucideDynamicIcon],
  templateUrl: './sign-in.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Emitted when a visitor wants to register (no sign-up flow wired up yet). */
  readonly createAccount = output<void>();

  /** Emitted when the visitor wants to leave the sign-in page. */
  readonly backToHome = output<void>();

  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly shieldIcon = LucideShieldCheck.icon;
  protected readonly mailIcon = LucideMail.icon;
  protected readonly lockIcon = LucideLock.icon;
  protected readonly eyeIcon = LucideEye.icon;
  protected readonly eyeOffIcon = LucideEyeOff.icon;
  protected readonly arrowRightIcon = LucideArrowRight.icon;
  protected readonly loaderIcon = LucideLoaderCircle.icon;
  protected readonly alertIcon = LucideCircleAlert.icon;
  protected readonly checkIcon = LucideCheck.icon;

  protected togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  protected emailError(): string | null {
    const control = this.form.controls.email;
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return 'We need your email.';
    }
    if (control.hasError('email')) {
      return "That email doesn't look right.";
    }
    return null;
  }

  protected passwordError(): string | null {
    const control = this.form.controls.password;
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Please enter a password.';
    }
    if (control.hasError('minlength')) {
      const requiredLength = control.getError('minlength')?.requiredLength ?? 6;
      return `At least ${requiredLength} characters, please.`;
    }
    return null;
  }

  protected async submit(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    try {
      await this.auth.signIn(this.form.getRawValue());
    } catch (error) {
      this.errorMessage.set(this.toMessage(error));
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private toMessage(error: unknown): string {
    const message = error instanceof Error ? error.message : '';
    if (/invalid api key/i.test(message)) {
      return 'Supabase publishable key is missing or wrong — set it in environment.ts.';
    }
    if (/email not confirmed/i.test(message)) {
      return 'Confirm this email in Supabase first.';
    }
    if (/invalid login credentials/i.test(message)) {
      return 'Wrong email or password. Please try again.';
    }
    return 'Could not sign you in. Please try again.';
  }
}
