import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../infrastructure/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);

  email = '';
  password = '';
  readonly error = signal<string | null>(null);
  readonly busy = signal(false);

  async submit(): Promise<void> {
    if (!this.email || !this.password || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.auth.signIn({ email: this.email, password: this.password });
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      if (/invalid api key/i.test(message)) {
        this.error.set('Supabase publishable key is missing or wrong — set it in environment.ts.');
      } else if (/email not confirmed/i.test(message)) {
        this.error.set('Confirm this email in Supabase first.');
      } else {
        this.error.set('Wrong email or password.');
      }
    } finally {
      this.busy.set(false);
    }
  }
}
