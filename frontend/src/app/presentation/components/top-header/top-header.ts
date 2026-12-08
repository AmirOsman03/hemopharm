import { Component, input, output, signal } from '@angular/core';
import { LucideDynamicIcon, LucideLogOut, LucideMailOpen, LucideSettings } from '@lucide/angular';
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

  /** When signed in, the settings button opens a small menu instead of emitting rightClick. */
  readonly signedIn = input(false);

  /** Emitted when the left button is clicked. */
  readonly leftClick = output<void>();

  /** Emitted when the right button is clicked while signed out. */
  readonly rightClick = output<void>();

  /** Emitted when the user chooses "Sign out" from the settings menu. */
  readonly signOut = output<void>();

  protected readonly signOutIcon = LucideLogOut.icon;
  protected readonly menuOpen = signal(false);

  protected onRightClick(): void {
    this.menuOpen.update((open) => !open);
  }

  protected onSignOut(): void {
    this.menuOpen.set(false);
    this.signOut.emit();
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
