'use server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { LANGS } from './dict';
import { LANG_COOKIE } from './server';

export async function setLanguage(form: FormData) {
  const lang = String(form.get('lang'));
  if (!(LANGS as readonly string[]).includes(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', httpOnly: false });
  revalidatePath('/', 'layout');
}
