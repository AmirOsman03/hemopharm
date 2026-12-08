import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MemberProfile, ProfileTag } from '../../models/member-profile.model';
import { AvatarTone, ProfileAvatarComponent } from '../profile-avatar/profile-avatar.component';
import { MetricsRowComponent } from '../metrics-row/metrics-row.component';
import { StatusPillComponent } from '../status-pill/status-pill.component';

@Component({
  selector: 'app-member-profile-card',
  imports: [ProfileAvatarComponent, MetricsRowComponent, StatusPillComponent],
  templateUrl: './member-profile-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberProfileCardComponent {
  readonly profile = input.required<MemberProfile>();
  readonly avatarTone = input<AvatarTone>('gold');

  /** Forwarded when a tag pill is activated. */
  readonly tagClick = output<ProfileTag>();
}
