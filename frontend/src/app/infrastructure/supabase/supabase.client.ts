import { createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

if (environment.supabasePublishableKey.startsWith('PASTE_')) {
  console.error(
    '[supabase] Publishable key not configured: set supabasePublishableKey in src/environments/environment.ts',
  );
}

export const supabase = createClient(environment.supabaseUrl, environment.supabasePublishableKey);
