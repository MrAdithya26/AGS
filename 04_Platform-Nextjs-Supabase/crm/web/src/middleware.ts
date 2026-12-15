import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Refreshes the login session on every request, sends signed-out visitors to /login (staff) or /portal/login (customers),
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
  const path = req.nextUrl.pathname;
  // Open without signing in: staff and customer sign-in, the sign-in callback and the public tracking page.
  const open = ['/login', '/auth', '/t', '/portal/login'].some(p => path === p || path.startsWith(p + '/'));
  if (!user && !open) {
    const url = req.nextUrl.clone(); url.pathname = path.startsWith('/portal') ? '/portal/login' : '/login'; url.search = '';
    return NextResponse.redirect(url);
  }
  return res;
}
// Static files, icons, the PWA manifest and the health check skip the login check.
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health|manifest.webmanifest|icons/|.*\\.(?:svg|png|jpg|ico|woff2)$).*)'] };
