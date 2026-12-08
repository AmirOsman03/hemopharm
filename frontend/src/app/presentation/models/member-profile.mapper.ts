import { AccountProfile, Gender, UserAccount } from '../../domain/models/user.model';
import { MemberProfile, ProfileTag } from './member-profile.model';

const NOT_SET = '—';

const GENDER_LABELS: Record<Gender, string> = {
  FEMALE: 'Female',
  MALE: 'Male',
  OTHER: 'Other',
};

function ageFrom(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) {
    return null;
  }

  const dob = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(dob.getTime())) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDelta = today.getMonth() - dob.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
    age--;
  }

  return age >= 0 ? age : null;
}

function tagsFor(profile: AccountProfile | null): readonly ProfileTag[] {
  if (!profile) {
    return [{ label: 'Profile not set up', variant: 'amber' }];
  }

  const tags: ProfileTag[] = [];
  if (profile.gender) {
    tags.push({ label: GENDER_LABELS[profile.gender], variant: 'purple' });
  }
  // Presence-only labels keep pill text compact; swap for the raw values if needed.
  if (profile.phone) {
    tags.push({ label: 'Phone on file', variant: 'green' });
  }
  if (profile.address) {
    tags.push({ label: 'Address on file', variant: 'blue' });
  }

  return tags.length > 0 ? tags : [{ label: 'No additional details', variant: 'neutral' }];
}

/** Maps the backend account shape to the card's presentational view model. */
export function toMemberProfile(account: UserAccount): MemberProfile {
  const profile = account.profile;
  const name = account.name || profile?.name || account.email || 'Member';

  return {
    id: String(account.id),
    name,
    // The backend does not expose an avatar yet; the avatar component falls back to a Lucide icon.
    avatarUrl: null,
    avatarAlt: `Profile of ${name}`,
    metrics: [
      { label: 'Age', value: ageFrom(profile?.dateOfBirth ?? null) ?? NOT_SET },
      // Height and weight are not stored by the backend yet.
      { label: 'Height', value: NOT_SET },
      { label: 'Weight', value: NOT_SET },
    ],
    tags: tagsFor(profile),
  };
}
