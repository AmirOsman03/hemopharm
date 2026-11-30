import { computed, Injectable, signal } from '@angular/core';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../supabase/supabase.client';

/** Thin wrapper over supabase-js auth. The session is the single source of truth for the UI. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentSession = signal<Session | null>(null);

  readonly session = this.currentSession.asReadonly();
  readonly ready = signal(false);
  readonly email = computed(() => this.currentSession()?.user.email ?? null);

  constructor() {
    void supabase.auth.getSession().then(({ data }) => {
      this.currentSession.set(data.session);
      this.ready.set(true);
    });
    supabase.auth.onAuthStateChange((_event, session) => this.currentSession.set(session));
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw error;
    }
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  }
}
