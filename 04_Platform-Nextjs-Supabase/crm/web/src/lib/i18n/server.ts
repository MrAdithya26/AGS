import 'server-only';
import { cookies } from 'next/headers';
import { LANGS, translate, type Key, type Lang } from './dict';

export const LANG_COOKIE = 'ags_lang';

/** The signed-in person's language (cookie), English by default on staff screens. */
export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return (LANGS as readonly string[]).includes(v ?? '') ? (v as Lang) : 'en';
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars) };
}
