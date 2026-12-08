import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ProfileTag, ProfileTagVariant } from '../../models/member-profile.model';

const BASE_CLASSES =
  'inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold ' +
  'transition-colors duration-150 focus-visible:outline focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-profile-ink';

/** The single source of truth for pill colours. Add a variant by adding one entry here. */
const VARIANT_CLASSES: Record<ProfileTagVariant, string> = {
  purple: 'border-[#D8C9EE] bg-[#EEE8F9] text-[#4A3266] hover:bg-[#E6DDF5]',
  green: 'border-[#C4E4CF] bg-[#E3F4E9] text-[#255B3A] hover:bg-[#D8EEDF]',
  blue: 'border-[#C7E1F3] bg-[#E4F1FB] text-[#234B68] hover:bg-[#D9EAF7]',
  amber: 'border-[#EEDCB8] bg-[#FBF1DC] text-[#6A4A16] hover:bg-[#F6E9CD]',
  neutral: 'border-[#E3D7C9] bg-[#F4EEE6] text-[#4A3830] hover:bg-[#EFE7DD]',
};

@Component({
  selector: 'app-status-pill',
  templateUrl: './status-pill.component.html',
  host: { class: 'inline-block leading-none' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPillComponent {
  readonly label = input.required<string>();
  readonly variant = input<ProfileTagVariant>('neutral');

  /** Emits the whole tag so the card can forward it without rebuilding the object. */
  readonly selected = output<ProfileTag>();

  protected readonly classes = computed(() => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]}`);

  protected onClick(): void {
    this.selected.emit({ label: this.label(), variant: this.variant() });
  }
}
