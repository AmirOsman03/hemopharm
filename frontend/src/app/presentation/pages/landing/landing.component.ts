import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import {
  LucideArrowRight,
  LucideCheck,
  LucideDynamicIcon,
  LucideFileUp,
  LucideLightbulb,
  LucideScanLine,
} from '@lucide/angular';
import type { LucideIconData } from '@lucide/angular';

interface LandingFeature {
  readonly icon: LucideIconData;
  readonly title: string;
  readonly body: string;
}

interface LandingStep {
  readonly title: string;
  readonly body: string;
}

interface PreviewRow {
  readonly label: string;
  readonly width: number;
  readonly color: string;
}

@Component({
  selector: 'app-landing',
  imports: [LucideDynamicIcon],
  templateUrl: './landing.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingComponent {
  /** Emitted when the visitor wants to create an account / sign in. */
  readonly join = output<void>();

  protected readonly arrowRight = LucideArrowRight.icon;
  protected readonly checkIcon = LucideCheck.icon;
  protected readonly fileIcon = LucideFileUp.icon;

  protected readonly trustPoints: readonly string[] = [
    'Private by default',
    'No setup needed',
    'Built for real lab reports',
  ];

  protected readonly previewRows: readonly PreviewRow[] = [
    { label: 'Parameters detected', width: 100, color: 'bg-[#e86a8d]' },
    { label: 'Grouped by category', width: 78, color: 'bg-[#efc36a]' },
    { label: 'Plain-language insights', width: 56, color: 'bg-[#8fcaa8]' },
  ];

  protected readonly features: readonly LandingFeature[] = [
    {
      icon: LucideFileUp.icon,
      title: 'Upload in seconds',
      body: 'Drop a PDF or snap a photo of your lab report — no manual typing.',
    },
    {
      icon: LucideScanLine.icon,
      title: 'Every value extracted',
      body: 'Parameters are read automatically and grouped by category.',
    },
    {
      icon: LucideLightbulb.icon,
      title: 'Plain-language insights',
      body: "See what's in range and what deserves a closer look.",
    },
  ];

  protected readonly steps: readonly LandingStep[] = [
    {
      title: 'Create your account',
      body: 'A quick email and password is all it takes to get started.',
    },
    {
      title: 'Add a lab report',
      body: 'Upload the PDF or photo from your latest blood test.',
    },
    {
      title: 'Understand your results',
      body: 'Review clear, organized values you can act on with your doctor.',
    },
  ];
}
