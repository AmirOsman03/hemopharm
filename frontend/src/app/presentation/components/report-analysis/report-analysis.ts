import { Component, input } from '@angular/core';
import { Analysis } from '../../../domain/models/blood-test.model';

@Component({
  selector: 'app-report-analysis',
  templateUrl: './report-analysis.html',
})
export class ReportAnalysis {
  readonly analysis = input.required<Analysis>();
}
