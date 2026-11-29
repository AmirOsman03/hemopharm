import { Component, output } from '@angular/core';

@Component({
  selector: 'app-results-empty',
  templateUrl: './results-empty.html',
})
export class ResultsEmpty {
  readonly reset = output<void>();
}
