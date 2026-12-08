import { Component, computed, inject, signal } from '@angular/core';
import { BloodTestResults } from './presentation/components/blood-test-results/blood-test-results';
import { BloodTest } from './domain/models/blood-test.model';
import { BloodTestApi } from './infrastructure/api/blood-test.api';
import { AuthService } from './infrastructure/auth/auth.service';
import { BottomNav, BottomNavItem } from './presentation/components/bottom-nav/bottom-nav';
import { TopHeader } from './presentation/components/top-header/top-header';
import {
  RadialArcChart,
  RadialArcItem,
} from './presentation/components/radial-arc-chart/radial-arc-chart';
import { LandingComponent } from './presentation/pages/landing/landing.component';
import { MemberOverviewComponent } from './presentation/pages/member-overview/member-overview.component';
import { SignInComponent } from './presentation/pages/sign-in/sign-in.component';

@Component({
  selector: 'app-root',
  imports: [
    BloodTestResults,
    BottomNav,
    TopHeader,
    RadialArcChart,
    MemberOverviewComponent,
    LandingComponent,
    SignInComponent,
  ],
  templateUrl: './app.html',
})
export class App {
  private readonly bloodTestApi = inject(BloodTestApi);
  readonly auth = inject(AuthService);

  readonly report = signal<BloodTest | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showLogin = signal(false);
  /** The header is always visible once auth state is known (including the sign-in page). */
  readonly showHeader = computed(() => this.auth.ready());

  readonly title = signal('hemopharm');

  readonly activeTab = signal('health');
  readonly navItems: BottomNavItem[] = [
    { id: 'health', label: 'Health' },
    { id: 'profile', label: 'Profile' },
    { id: 'analysis', label: 'Analysis' },
    { id: 'more', label: 'More' },
  ];

  readonly chartActiveId = signal<string | null>('vitamin-d');
  readonly chartItems: RadialArcItem[] = [
    { id: 'vitamin-d', label: 'Vitamin D', progress: 1, completed: true },
    { id: 'iron', label: 'Iron', progress: 0.78, benchmark: 0.6 },
    { id: 'b12', label: 'B12', progress: 0.64 },
    { id: 'folate', label: 'Folate', progress: 0.52, benchmark: 0.7 },
    { id: 'magnesium', label: 'Magnesium', progress: 0.41 },
    { id: 'calcium', label: 'Calcium', progress: 0.86 },
  ];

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

  /** Header left button: home/reset when signed in, back/scroll to features when signed out. */
  onLearnMore(): void {
    if (this.auth.session()) {
      this.reset();
      return;
    }
    if (this.showLogin()) {
      this.showLogin.set(false);
      return;
    }
    document.getElementById('landing-features')?.scrollIntoView({ behavior: 'smooth' });
  }

  onSignOut(): void {
    this.showLogin.set(false);
    this.reset();
    void this.auth.signOut();
  }
}
