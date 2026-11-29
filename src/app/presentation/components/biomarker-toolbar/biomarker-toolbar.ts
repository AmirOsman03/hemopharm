import { Component, ElementRef, input, output, viewChild } from '@angular/core';

export type FilterValue = 'all' | 'abnormal' | 'borderline';

export interface FilterOption {
  label: string;
  value: FilterValue;
}

@Component({
  selector: 'app-biomarker-toolbar',
  templateUrl: './biomarker-toolbar.html',
})
export class BiomarkerToolbar {
  readonly filterOptions = input.required<FilterOption[]>();
  readonly filter = input.required<FilterValue>();
  readonly search = input('');
  readonly allExpanded = input(false);

  readonly filterChange = output<FilterValue>();
  readonly searchChange = output<string>();
  readonly toggleAll = output<void>();

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  focus(): void {
    this.searchInput()?.nativeElement.focus();
  }

  onSearch(value: string): void {
    this.searchChange.emit(value);
  }

  clear(): void {
    this.searchChange.emit('');
    this.focus();
  }
}
