import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { BloodTest } from '../../../domain/models/blood-test.model';

export interface ReportCounts {
  all: number;
  abnormal: number;
  borderline: number;
}

@Component({
  selector: 'app-report-summary',
  imports: [DatePipe],
  templateUrl: './report-summary.html',
})
export class ReportSummary {
  readonly report = input.required<BloodTest>();
  readonly counts = input.required<ReportCounts>();
  readonly summary = output<void>();
  readonly back = output<void>();
}
