import 'server-only';
import { cookies } from 'next/headers';
import { LANGS, translate, type Key, type Lang } from './dict';

export const LANG_COOKIE = 'ags_lang';

/** The person's language (cookie). Staff screens default to English, customer screens to Telugu. */
export async function getLang(fallback: Lang = 'en'): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return (LANGS as readonly string[]).includes(v ?? '') ? (v as Lang) : fallback;
}

export async function getT(fallback: Lang = 'en') {
  const lang = await getLang(fallback);
  return { lang, t: (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars) };
}
