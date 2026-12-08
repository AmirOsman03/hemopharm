/** Pastel tones available for profile attribute pills. */
export type ProfileTagVariant = 'purple' | 'green' | 'blue' | 'amber' | 'neutral';

/** A single biometric value shown inside the card's 3-column strip. */
export interface MetricItem {
  readonly label: string;
  readonly value: string | number;
  readonly unit?: string;
}

/** A small attribute/status badge rendered below the biometrics. */
export interface ProfileTag {
  readonly label: string;
  readonly variant: ProfileTagVariant;
}

/** Everything the member profile card needs to render. */
export interface MemberProfile {
  readonly id: string;
  readonly name: string;
  readonly avatarUrl: string | null;
  readonly avatarAlt: string;
  readonly metrics: readonly MetricItem[];
  readonly tags: readonly ProfileTag[];
}
