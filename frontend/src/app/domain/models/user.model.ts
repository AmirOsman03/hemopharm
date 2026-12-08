/** Mirrors the backend `User` record returned by `GET /api/users/me`. */
export interface UserAccount {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly profile: AccountProfile | null;
}

/** Mirrors the backend `UserProfile` record embedded in a `UserAccount`. */
export interface AccountProfile {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly dateOfBirth: string | null;
  readonly gender: Gender | null;
  readonly phone: string | null;
  readonly address: string | null;
}

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
