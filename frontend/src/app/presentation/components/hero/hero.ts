import { Component, input, output } from '@angular/core';
import { Upload } from '../upload/upload';

@Component({
  selector: 'app-hero',
  imports: [Upload],
  templateUrl: './hero.html',
})
export class Hero {
  readonly signedIn = input(true);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly file = output<File>();
  readonly signIn = output<void>();
}
