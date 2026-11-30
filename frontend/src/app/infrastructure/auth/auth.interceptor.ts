import { HttpInterceptorFn } from '@angular/common/http';
import { from, switchMap } from 'rxjs';
import { supabase } from '../supabase/supabase.client';

/** Attaches the Supabase access token to every /api call; getSession() refreshes it when needed. */
export const authInterceptor: HttpInterceptorFn = (req, next) =>
  from(supabase.auth.getSession()).pipe(
    switchMap(({ data }) => {
      const token = data.session?.access_token;
      return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
    }),
  );
