import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { UserAccount } from '../../../domain/models/user.model';
import { UserApi } from '../../../infrastructure/api/user.api';
import { MemberProfileCardComponent } from '../../components/member-profile-card/member-profile-card.component';
import { toMemberProfile } from '../../models/member-profile.mapper';
import { MemberProfile, ProfileTag } from '../../models/member-profile.model';

@Component({
  selector: 'app-member-overview',
  imports: [MemberProfileCardComponent],
  templateUrl: './member-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberOverviewComponent {
  private readonly userApi = inject(UserApi);

  protected readonly account = signal<UserAccount | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly selectedTag = signal<ProfileTag | null>(null);

  protected readonly profile = computed<MemberProfile | null>(() => {
    const account = this.account();
    return account ? toMemberProfile(account) : null;
  });

  constructor() {
    this.load();
  }

  /** Reads the cached account first; `refresh` bypasses the cache and re-fetches. */
  protected load(refresh = false): void {
    this.loading.set(true);
    this.error.set(null);

    this.userApi.me({ refresh }).subscribe({
      next: (account) => {
        this.account.set(account);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your profile.');
        this.loading.set(false);
      },
    });
  }

  protected onTagClick(tag: ProfileTag): void {
    this.selectedTag.set(tag);
  }
}
