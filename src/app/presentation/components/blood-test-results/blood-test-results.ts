import { Component, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { BloodTest } from '../../../domain/models/blood-test.model';
import { ResultView, toResultView } from '../../../domain/blood-test/result-view';
import { AttentionList } from '../attention-list/attention-list';
import { BiomarkerList, BiomarkerGroup } from '../biomarker-list/biomarker-list';
import { BiomarkerToolbar, FilterOption, FilterValue } from '../biomarker-toolbar/biomarker-toolbar';
import { ReportAnalysis } from '../report-analysis/report-analysis';
import { ReportSummary, ReportCounts } from '../report-summary/report-summary';
import { ResultDrawer } from '../result-drawer/result-drawer';
import { ResultsEmpty } from '../results-empty/results-empty';
import { ResultsLoading } from '../results-loading/results-loading';

@Component({
  selector: 'app-results',
  imports: [
    ResultsLoading,
    ReportSummary,
    AttentionList,
    BiomarkerToolbar,
    BiomarkerList,
    ResultsEmpty,
    ReportAnalysis,
    ResultDrawer,
  ],
  templateUrl: './blood-test-results.html',
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class BloodTestResults {
  readonly report = input<BloodTest | null>(null);
  readonly loading = input(false);
  readonly back = output<void>();

  readonly filter = signal<FilterValue>('all');
  readonly search = signal('');
  readonly collapsed = signal<ReadonlySet<string>>(new Set());
  readonly selected = signal<ResultView | null>(null);
  readonly drawerOpen = signal(false);
  readonly summaryOpen = signal(false);

  private readonly toolbar = viewChild(BiomarkerToolbar);

  constructor() {
    effect(() => {
      const views = this.allViews();
      this.collapsed.set(smartDefaultCollapsed(views));
    });
  }

  readonly allViews = computed(() => (this.report()?.results ?? []).map(toResultView));

  readonly attention = computed(() => this.allViews().filter((view) => isOutOfRange(view.status)));

  readonly counts = computed<ReportCounts>(() => ({
    all: this.allViews().length,
    abnormal: this.attention().length,
    borderline: this.allViews().filter((view) => view.status === 'BORDERLINE').length,
  }));

  readonly filterOptions = computed<FilterOption[]>(() => [
    { label: `All (${this.counts().all})`, value: 'all' },
    { label: `Abnormal (${this.counts().abnormal})`, value: 'abnormal' },
    { label: `Borderline (${this.counts().borderline})`, value: 'borderline' },
  ]);

  readonly visibleViews = computed(() => {
    const filter = this.filter();
    const query = this.search().trim().toLowerCase();
    return this.allViews().filter((view) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'abnormal' && isOutOfRange(view.status)) ||
        (filter === 'borderline' && view.status === 'BORDERLINE');
      return matchesFilter && (!query || view.name.toLowerCase().includes(query));
    });
  });

  readonly groups = computed<BiomarkerGroup[]>(() => {
    const groups: BiomarkerGroup[] = [];
    for (const view of this.visibleViews()) {
      let group = groups.find((item) => item.category === view.category);
      if (!group) {
        group = { category: view.category, views: [] };
        groups.push(group);
      }
      group.views.push(view);
    }
    return groups;
  });

  readonly allExpanded = computed(
    () => this.groups().length > 0 && this.groups().every((group) => !this.collapsed().has(group.category)),
  );

  toggleCategory(category: string): void {
    const next = new Set(this.collapsed());
    if (next.has(category)) next.delete(category);
    else next.add(category);
    this.collapsed.set(next);
  }

  toggleAll(): void {
    if (this.allExpanded()) {
      this.collapsed.set(new Set(this.groups().map((group) => group.category)));
    } else {
      this.collapsed.set(new Set());
    }
  }

  resetFilters(): void {
    this.filter.set('all');
    this.search.set('');
    this.collapsed.set(smartDefaultCollapsed(this.allViews()));
  }

  onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.toolbar()?.focus();
      return;
    }
    if (event.key === 'Escape' && this.drawerOpen()) {
      this.closeDrawer();
    }
  }

  openResult(view: ResultView): void {
    this.selected.set(view);
    this.summaryOpen.set(false);
    this.drawerOpen.set(true);
  }

  openSummary(): void {
    this.summaryOpen.set(true);
    this.selected.set(null);
    this.drawerOpen.set(true);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
    this.selected.set(null);
    this.summaryOpen.set(false);
  }
}

function isOutOfRange(status: ResultView['status']): boolean {
  return status === 'HIGH' || status === 'LOW' || status === 'ABNORMAL';
}

function smartDefaultCollapsed(views: ResultView[]): ReadonlySet<string> {
  const byCategory = new Map<string, ResultView[]>();
  for (const view of views) {
    const arr = byCategory.get(view.category) ?? [];
    arr.push(view);
    byCategory.set(view.category, arr);
  }
  const collapsed = new Set<string>();
  for (const [category, items] of byCategory) {
    if (items.every((v) => v.status === 'NORMAL')) {
      collapsed.add(category);
    }
  }
  return collapsed;
}
