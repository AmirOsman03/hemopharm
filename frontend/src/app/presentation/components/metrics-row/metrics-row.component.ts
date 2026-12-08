import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MetricItem } from '../../models/member-profile.model';

@Component({
  selector: 'app-metrics-row',
  templateUrl: './metrics-row.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetricsRowComponent {
  /** Data-driven metrics; add, remove or reorder items without touching the template. */
  readonly metrics = input.required<readonly MetricItem[]>();
}
