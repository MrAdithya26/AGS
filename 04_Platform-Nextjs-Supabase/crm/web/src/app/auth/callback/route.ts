// Google sign-in (and email links) come back here with a one-time code, which becomes the session cookie.
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { safeNext } from '@/lib/site';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const next = safeNext(req.nextUrl.searchParams.get('next'));
  const url = req.nextUrl.clone(); url.search = '';
  if (code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) { url.pathname = next; return NextResponse.redirect(url); }
  }
  url.pathname = '/portal/login'; url.searchParams.set('error', 'google');
  return NextResponse.redirect(url);
}
