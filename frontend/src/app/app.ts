import { Component, inject, signal } from '@angular/core';
import { Hero } from './presentation/components/hero/hero';
import { BloodTestResults } from './presentation/components/blood-test-results/blood-test-results';
import { Login } from './presentation/components/login/login';
import { BloodTest } from './domain/models/blood-test.model';
import { BloodTestApi } from './infrastructure/api/blood-test.api';
import { AuthService } from './infrastructure/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [Hero, BloodTestResults, Login],
  templateUrl: './app.html',
})
export class App {
  private readonly bloodTestApi = inject(BloodTestApi);
  readonly auth = inject(AuthService);

  readonly report = signal<BloodTest | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showLogin = signal(false);

  onFile(file: File): void {
    this.loading.set(true);
    this.error.set(null);
    this.report.set(null);

    this.bloodTestApi.extract(file).subscribe({
      next: (report) => {
        this.report.set(report);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not read that report. Try a PDF, JPEG or PNG lab report.');
        this.loading.set(false);
      },
    });
  }

  reset(): void {
    this.report.set(null);
    this.error.set(null);
    this.loading.set(false);
  }

  onSignOut(): void {
    this.showLogin.set(false);
    this.reset();
    void this.auth.signOut();
  }
}
