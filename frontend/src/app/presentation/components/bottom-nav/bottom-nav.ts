import { Component, input, output } from '@angular/core';
import {
  LucideDynamicIcon,
  LucideEllipsis,
  LucideHeart,
  LucideStethoscope,
  LucideUserRound,
} from '@lucide/angular';
import type { LucideIconData } from '@lucide/angular';

export interface BottomNavItem {
  id: string;
  label: string;
  /** Optional route path for consumer-side navigation. */
  route?: string;
  /** Optional badge value (e.g. a count). Kept simple for future use. */
  badge?: string | number;
  disabled?: boolean;
}

/** Icon per nav item id. Unknown ids fall back to the default icon. */
const ICONS: Record<string, LucideIconData> = {
  health: LucideHeart.icon,
  profile: LucideUserRound.icon,
  analysis: LucideStethoscope.icon,
  more: LucideEllipsis.icon,
};

const FALLBACK_ICON = LucideEllipsis.icon;

@Component({
  selector: 'app-bottom-nav',
  imports: [LucideDynamicIcon],
  templateUrl: './bottom-nav.html',
  styleUrl: './bottom-nav.scss',
})
export class BottomNav {
  /** Navigation items to render. */
  readonly items = input.required<BottomNavItem[]>();

  /** ID of the currently active item. */
  readonly activeId = input<string | null>(null);

  /** Accessible label for the nav landmark. */
  readonly ariaLabel = input('Primary navigation');

  /** Emitted when a user selects an item. */
  readonly selected = output<BottomNavItem>();

  isActive(item: BottomNavItem): boolean {
    return item.id === this.activeId();
  }

  iconData(item: BottomNavItem): LucideIconData {
    return ICONS[item.id] ?? FALLBACK_ICON;
  }

  /** Used to style the filled-heart active state (pink fill + plum outline). */
  isFilledHeart(item: BottomNavItem): boolean {
    return this.isActive(item) && item.id === 'health';
  }

  onSelect(item: BottomNavItem): void {
    if (item.disabled) {
      return;
    }
    this.selected.emit(item);
  }
}
