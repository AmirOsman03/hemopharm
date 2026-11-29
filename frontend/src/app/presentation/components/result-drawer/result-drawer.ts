import { Component, input, output } from '@angular/core';
import { ResultView } from '../../../domain/blood-test/result-view';
import { BloodTest } from '../../../domain/models/blood-test.model';
import { ReportCounts } from '../report-summary/report-summary';
import { tagClass, tagLabel } from '../blood-test-results/status-ui';

@Component({
  selector: 'app-result-drawer',
  templateUrl: './result-drawer.html',
})
export class ResultDrawer {
  readonly open = input(false);
  readonly selected = input<ResultView | null>(null);
  readonly summaryOpen = input(false);
  readonly report = input<BloodTest | null>(null);
  readonly counts = input.required<ReportCounts>();

  readonly closed = output<void>();

  readonly tagLabel = tagLabel;
  readonly tagClass = tagClass;
}
