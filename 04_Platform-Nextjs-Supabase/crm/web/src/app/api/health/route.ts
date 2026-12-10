// Health check for hosting and uptime monitors: https://app.agsservices.in/api/health
// Says whether the app is running and its settings are present. Never returns secrets or data.
import pkg from '../../../../package.json';

export const dynamic = 'force-dynamic';

export function GET() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return Response.json(
    { ok: configured, app: 'ags-platform', version: pkg.version, time: new Date().toISOString(), ...(configured ? {} : { problem: 'Supabase settings missing' }) },
    { status: configured ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
}
