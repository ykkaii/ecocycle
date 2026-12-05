import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Укажите VITE_SUPABASE_URL и публичный ключ Supabase в .env, затем перезапустите Vite.');
}
if (supabaseKey.startsWith('sb_secret_')) {
  throw new Error('Для браузера нужен публичный ключ Supabase, не secret key.');
}
const projectOrigin = new URL(supabaseUrl).origin;
export const supabase = createClient(supabaseUrl, supabaseKey, {
  global: {
    headers: { apikey: supabaseKey },
    fetch: (input, init) => {
      const request = new Request(input, init);
      if (new URL(request.url).origin !== projectOrigin) return fetch(request);
      const headers = new Headers(request.headers);
      headers.set('apikey', supabaseKey);
      // Publishable keys are not JWTs; preserve actual user session tokens.
      if (supabaseKey.startsWith('sb_publishable_') && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
        headers.delete('Authorization');
      }
      return fetch(new Request(request, { headers }));
    },
  },
});
