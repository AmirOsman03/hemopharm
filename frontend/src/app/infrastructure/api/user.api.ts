import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { UserAccount } from '../../domain/models/user.model';

const STORAGE_KEY = 'hemopharm:user';

@Injectable({ providedIn: 'root' })
export class UserApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/users';

  /**
   * Returns the account stored in localStorage when available, so opening the
   * profile page does not hit the backend again. Pass `{ refresh: true }` to
   * bypass the cache and re-fetch.
   */
  me(options: { refresh?: boolean } = {}): Observable<UserAccount> {
    const cached = options.refresh ? null : this.readCache();
    if (cached) {
      return of(cached);
    }

    return this.http
      .get<UserAccount>(`${this.url}/me`)
      .pipe(tap((account) => this.writeCache(account)));
  }

  /** Drops the cached account, e.g. on sign-out so the next user starts clean. */
  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  private readCache(): UserAccount | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as UserAccount;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  private writeCache(account: UserAccount): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  }
}
