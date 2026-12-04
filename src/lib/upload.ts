import { supabase } from './supabase';

/**
 * Загрузка изображения в bucket `listings`.
 * Вернёт публичный URL или null при ошибке.
 */
export async function uploadListingImage(
  file: File,
  userId: string
): Promise<{ url: string | null; error: string | null }> {
  if (!file.type.startsWith('image/')) {
    return { url: null, error: 'Можно загружать только изображения' };
  }
  // ~5 МБ
  if (file.size > 5 * 1024 * 1024) {
    return { url: null, error: 'Файл больше 5 МБ' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('listings').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });

  if (error) {
    const msg = error.message.includes('Bucket not found')
      ? 'В Supabase Storage создайте публичный bucket с именем «listings».'
      : error.message;
    return { url: null, error: msg };
  }

  const { data } = supabase.storage.from('listings').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}
