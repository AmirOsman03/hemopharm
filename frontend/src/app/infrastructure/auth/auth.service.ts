import { computed, inject, Injectable, signal } from '@angular/core';
import { Session } from '@supabase/supabase-js';
import { AuthSessionResponse, SignInCredentials } from '../../domain/models/auth.model';
import { UserApi } from '../api/user.api';
import { supabase } from '../supabase/supabase.client';

/** Thin wrapper over supabase-js auth. The session is the single source of truth for the UI. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userApi = inject(UserApi);
  private readonly currentSession = signal<Session | null>(null);

  readonly session = this.currentSession.asReadonly();
  readonly ready = signal(false);
  readonly email = computed(() => this.currentSession()?.user.email ?? null);
  readonly currentUser = computed(() => this.currentSession()?.user ?? null);
  readonly isAuthenticated = computed(() => this.currentSession() !== null);

  constructor() {
    void supabase.auth.getSession().then(({ data }) => {
      this.currentSession.set(data.session);
      this.ready.set(true);
    });
    supabase.auth.onAuthStateChange((_event, session) => {
      this.currentSession.set(session);
      if (!session) {
        // Keep the cached profile scoped to the signed-in user.
        this.userApi.clear();
      }
    });
  }

  /** Signs in and stores the session in signals. Throws on failure so the UI can show it. */
  async signIn(credentials: SignInCredentials): Promise<AuthSessionResponse> {
    const { data, error } = await supabase.auth.signInWithPassword(credentials);
    if (error) {
      throw error;
    }
    if (!data.session) {
      throw new Error('Sign-in succeeded without a session.');
    }

    this.currentSession.set(data.session);
    return data.session;
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  }
}
