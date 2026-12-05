import { Component, input, output } from '@angular/core';
import { LucideDynamicIcon, LucideMailOpen, LucideSettings } from '@lucide/angular';
import type { LucideIconData } from '@lucide/angular';

@Component({
  selector: 'app-top-header',
  imports: [LucideDynamicIcon],
  templateUrl: './top-header.html',
  styleUrl: './top-header.scss',
})
export class TopHeader {
  /** Center title text. */
  readonly title = input('hemopharm');

  /** Lucide icon shown in the left circular button. */
  readonly leftIcon = input<LucideIconData>(LucideMailOpen.icon);

  /** Lucide icon shown in the right circular button. */
  readonly rightIcon = input<LucideIconData>(LucideSettings.icon);

  /** Accessible labels for the icon buttons. */
  readonly leftAriaLabel = input('Home');
  readonly rightAriaLabel = input('Settings');

  /** Emitted when the left button is clicked. */
  readonly leftClick = output<void>();

  /** Emitted when the right button is clicked. */
  readonly rightClick = output<void>();
}
