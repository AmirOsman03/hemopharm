import { Component, input, output } from '@angular/core';
import { ResultView } from '../../../domain/blood-test/result-view';
import { tagClass, tagLabel } from '../blood-test-results/status-ui';

export interface BiomarkerGroup {
  category: string;
  views: ResultView[];
}

@Component({
  selector: 'app-biomarker-list',
  templateUrl: './biomarker-list.html',
})
export class BiomarkerList {
  readonly groups = input.required<BiomarkerGroup[]>();
  readonly collapsed = input.required<ReadonlySet<string>>();

  readonly toggleCategory = output<string>();
  readonly select = output<ResultView>();

  readonly tagLabel = tagLabel;
  readonly tagClass = tagClass;

  isCollapsed(category: string): boolean {
    return this.collapsed().has(category);
  }

  abnormalCount(group: BiomarkerGroup): number {
    return group.views.filter((v) => v.status !== 'NORMAL').length;
  }
}
