import type { Session, User } from '@supabase/supabase-js';

/** The authenticated user carried by a session (Supabase `User`). */
export type AuthUser = User;

/** The session returned after a successful sign-in (Supabase `Session`). */
export type AuthSessionResponse = Session;

/** Credentials submitted by the sign-in form. */
export interface SignInCredentials {
  readonly email: string;
  readonly password: string;
}
