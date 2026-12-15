import 'server-only';
import { headers } from 'next/headers';

/** The address people use to reach the app (https://app.agsservices.in), for sign-in links and Google sign-in. */
export async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/** Only same-site paths may be used after sign-in (no open redirects). */
export const safeNext = (v: string | null | undefined, fallback = '/portal') =>
  v && v.startsWith('/') && !v.startsWith('//') && !v.startsWith('/\\') ? v : fallback;
