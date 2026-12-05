import { Component, computed, input, output } from '@angular/core';

export interface RadialArcItem {
  id: string;
  label: string;
  /** Progress from 0 to 1. */
  progress: number;
  /** Arc color. Defaults to the built-in palette by index. */
  color?: string;
  /** Completed arcs end with a check badge. */
  completed?: boolean;
  /** Optional target marker from 0 to 1. */
  benchmark?: number;
}

interface Point {
  x: number;
  y: number;
}

interface BenchmarkLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface Lane {
  item: RadialArcItem;
  width: number;
  color: string;
  trackPath: string;
  progressPath: string;
  end: Point;
  markerRadius: number;
  checkPath: string;
  percentLabel: number;
  benchmark: BenchmarkLine | null;
}

const PALETTE = ['#ffbe42', '#9be2f7', '#f584a8', '#9ce3b4', '#ffae7a', '#b99be8'];
const CENTER = 200;
const OUTER_RADIUS = 178;
const RADIUS_STEP = 24;
const LANE_WIDTH = 16;
const START_ANGLE = 225;
const SWEEP_ANGLE = 270;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function polar(radius: number, angle: number): Point {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.sin(radians),
    y: CENTER - radius * Math.cos(radians),
  };
}

function arcPath(radius: number, startAngle: number, endAngle: number): string {
  const start = polar(radius, startAngle);
  const end = polar(radius, endAngle);
  const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;

  return [
    `M ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
    `A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
  ].join(' ');
}

function checkPathAt(point: Point, size: number): string {
  return [
    `M ${(point.x - size * 0.42).toFixed(2)} ${(point.y + size * 0.02).toFixed(2)}`,
    `L ${(point.x - size * 0.1).toFixed(2)} ${(point.y + size * 0.32).toFixed(2)}`,
    `L ${(point.x + size * 0.45).toFixed(2)} ${(point.y - size * 0.3).toFixed(2)}`,
  ].join(' ');
}

@Component({
  selector: 'app-radial-arc-chart',
  templateUrl: './radial-arc-chart.html',
  styleUrl: './radial-arc-chart.scss',
})
export class RadialArcChart {
  /** Lanes are rendered outer to inner in the order given. */
  readonly items = input<RadialArcItem[]>([]);

  /** Optional id used to highlight the selected lane. */
  readonly activeId = input<string | null>(null);

  /** Accessible label for the chart. */
  readonly ariaLabel = input('Radial progress chart');

  /** Emitted when a lane or legend entry is selected. */
  readonly selected = output<RadialArcItem>();

  readonly lanes = computed<Lane[]>(() =>
    this.items().map((item, index) => {
      const radius = OUTER_RADIUS - index * RADIUS_STEP;
      const percent = clamp01(item.progress);
      const end = polar(radius, START_ANGLE + SWEEP_ANGLE * percent);
      const markerRadius = LANE_WIDTH / 2 + 3;
      const benchmarkPercent = item.benchmark == null ? null : clamp01(item.benchmark);

      return {
        item,
        width: LANE_WIDTH,
        color: item.color ?? PALETTE[index % PALETTE.length],
        trackPath: arcPath(radius, START_ANGLE, START_ANGLE + SWEEP_ANGLE),
        progressPath: arcPath(radius, START_ANGLE, START_ANGLE + SWEEP_ANGLE * percent),
        end,
        markerRadius,
        checkPath: checkPathAt(end, markerRadius),
        percentLabel: Math.round(percent * 100),
        benchmark:
          benchmarkPercent == null ? null : this.benchmarkLine(radius, benchmarkPercent),
      };
    }),
  );

  isActive(item: RadialArcItem): boolean {
    return item.id === this.activeId();
  }

  select(item: RadialArcItem): void {
    this.selected.emit(item);
  }

  private benchmarkLine(radius: number, percent: number): BenchmarkLine {
    const angle = START_ANGLE + SWEEP_ANGLE * percent;
    const inner = polar(radius - LANE_WIDTH / 2 - 3, angle);
    const outer = polar(radius + LANE_WIDTH / 2 + 3, angle);

    return { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y };
  }
}
