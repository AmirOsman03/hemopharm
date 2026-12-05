import { Component, input, output } from '@angular/core';
import {
  LucideDynamicIcon,
  LucideEllipsis,
  LucideHeart,
  LucideStethoscope,
  LucideUserRound,
} from '@lucide/angular';
import type { LucideIconData } from '@lucide/angular';

export type BottomNavIcon = 'heart' | 'heart-outline' | 'profile' | 'book' | 'more' | string;

export interface BottomNavItem {
  id: string;
  label: string;
  icon: BottomNavIcon;
  /** Optional icon to show when the item is active. Falls back to `icon`. */
  activeIcon?: BottomNavIcon;
  /** Optional route path for consumer-side navigation. */
  route?: string;
  /** Optional badge value (e.g. a count). Kept simple for future use. */
  badge?: string | number;
  disabled?: boolean;
}

/** Built-in icon map (Lucide icons). Easy to extend with more keys. */
const ICONS: Record<string, LucideIconData> = {
  heart: LucideHeart.icon,
  'heart-outline': LucideHeart.icon,
  profile: LucideUserRound.icon,
  book: LucideStethoscope.icon,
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

  iconName(item: BottomNavItem): BottomNavIcon {
    if (this.isActive(item) && item.activeIcon) {
      return item.activeIcon;
    }
    return item.icon;
  }

  iconData(item: BottomNavItem): LucideIconData {
    const name = this.iconName(item);
    return ICONS[name] ?? FALLBACK_ICON;
  }

  /** Used to style the filled-heart active state (pink fill + plum outline). */
  isFilledHeart(item: BottomNavItem): boolean {
    return this.iconName(item) === 'heart';
  }

  onSelect(item: BottomNavItem): void {
    if (item.disabled) {
      return;
    }
    this.selected.emit(item);
  }
}
