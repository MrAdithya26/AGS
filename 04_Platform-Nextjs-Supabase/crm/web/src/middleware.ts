import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Refreshes the login session on every request, sends signed-out visitors to /login,
// and passes the path to the layouts (x-ags-path) so they can check the role may open the page.
export async function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set('x-ags-path', req.nextUrl.pathname);
  let res = NextResponse.next({ request: { headers } });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        const h = new Headers(req.headers); h.set('x-ags-path', req.nextUrl.pathname);
        res = NextResponse.next({ request: { headers: h } });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser();
  const open = req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/auth');
  if (!user && !open) {
    const url = req.nextUrl.clone(); url.pathname = '/login'; url.search = ''; return NextResponse.redirect(url);
  }
  return res;
}
// Static files, icons, the PWA manifest and the health check skip the login check.
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health|manifest.webmanifest|icons/|.*\\.(?:svg|png|jpg|ico|woff2)$).*)'] };
