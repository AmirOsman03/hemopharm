import { Component, input, output } from '@angular/core';
import { ResultView } from '../../../domain/blood-test/result-view';
import { tagClass, tagLabel } from '../blood-test-results/status-ui';

@Component({
  selector: 'app-attention-list',
  templateUrl: './attention-list.html',
})
export class AttentionList {
  readonly items = input.required<ResultView[]>();
  readonly select = output<ResultView>();

  readonly tagLabel = tagLabel;
  readonly tagClass = tagClass;
}
