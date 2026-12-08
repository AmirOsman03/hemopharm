import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { LucideDynamicIcon, LucideUserRound } from '@lucide/angular';

/** Backdrop tones available for the circular avatar. */
export type AvatarTone = 'gold' | 'rose' | 'sage' | 'sky';

/** Preset avatar sizes. Keeps spacing decisions in the component, not the caller. */
export type AvatarSize = 'sm' | 'md' | 'lg';

const TONE_CLASSES: Record<AvatarTone, string> = {
  gold: 'bg-gradient-to-br from-profile-gold-soft to-profile-gold',
  rose: 'bg-gradient-to-br from-[#F8DFE4] to-[#E8B2C0]',
  sage: 'bg-gradient-to-br from-[#E5F2E0] to-[#BDDDB4]',
  sky: 'bg-gradient-to-br from-[#E3F1FB] to-[#B9DCF3]',
};

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'size-14 border-2',
  md: 'size-20 border-[3px]',
  lg: 'size-28 border-4',
};

const BASE_CLASSES =
  'grid shrink-0 place-items-center overflow-hidden rounded-full border-profile-ink ' +
  'shadow-[0_12px_24px_-14px_rgba(59,10,30,0.65)]';

@Component({
  selector: 'app-profile-avatar',
  imports: [LucideDynamicIcon],
  templateUrl: './profile-avatar.component.html',
  host: { class: 'inline-block leading-none' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileAvatarComponent {
  /** Portrait URL. When missing (or the image fails) a Lucide user icon is shown. */
  readonly src = input<string | null>(null);

  /** Accessible description of the portrait. */
  readonly alt = input.required<string>();

  /** Warm backdrop behind the portrait/fallback icon. */
  readonly bgTone = input<AvatarTone>('gold');

  /** Optional preset size. */
  readonly size = input<AvatarSize>('lg');

  protected readonly fallbackIcon = LucideUserRound.icon;
  protected readonly failed = signal(false);

  protected readonly showImage = computed(() => Boolean(this.src()) && !this.failed());

  protected readonly rootClasses = computed(
    () => `${BASE_CLASSES} ${SIZE_CLASSES[this.size()]} ${TONE_CLASSES[this.bgTone()]}`,
  );
}
