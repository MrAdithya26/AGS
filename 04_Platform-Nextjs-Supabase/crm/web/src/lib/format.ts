export const inr = (paise: number | null | undefined) => '₹' + ((paise || 0) / 100).toLocaleString('en-IN');
export const digits = (v: unknown) => String(v ?? '').replace(/\D/g, '');

// ---- Dates: AGS works in India time whatever the server's time zone is (Hostinger and Netlify servers run on UTC).
export const TZ = 'Asia/Kolkata';
/** A date-only value ('2026-12-10') is a calendar day; anything with a time is shown in India time. */
const parse = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T12:00:00+05:30') : new Date(v);
const parts = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  .formatToParts(d).filter(p => p.type !== 'literal').map(p => [p.type, p.value])) as Record<'year' | 'month' | 'day' | 'hour' | 'minute', string>;
/** 10 Dec 2026 */
export const fmtDate = (v: string | null | undefined) => v ? parse(v).toLocaleDateString('en-IN', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' }) : '';
/** 10 Dec, 02:35 pm */
export const fmtDateTime = (v: string | null | undefined) => v ? parse(v).toLocaleString('en-IN', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
/** 10-12-2026 (used in customer messages) */
export const dmy = (v: string | null | undefined) => { if (!v) return '-'; const p = parts(parse(v)); return `${p.day}-${p.month}-${p.year}`; };
/** The India calendar day of a moment as YYYY-MM-DD. */
export const istDay = (d: Date = new Date()) => { const p = parts(d); return `${p.year}-${p.month}-${p.day}`; };
export const ageOf = (dob: string | null | undefined, today = istDay()) => {
  if (!dob) return null; const [y, m, d] = dob.slice(0, 10).split('-').map(Number); const [ty, tm, td] = today.split('-').map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
};
export const validMobile = (m: string) => /^[6-9]\d{9}$/.test(m);

// Verhoeff check digit (Aadhaar numbers end with one)
const D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
export const validAadhaar = (n: string) => {
  if (!/^[2-9]\d{11}$/.test(n)) return false;
  let c = 0; n.split('').reverse().forEach((ch, i) => { c = D[c][P[i % 8][+ch]]; }); return c === 0;
};
export const ID_TYPES: [string, string][] = [['aadhaar', 'Aadhaar'], ['pan', 'PAN'], ['voter', 'Voter ID (EPIC)'], ['passport', 'Passport'], ['dl', 'Driving licence'], ['ration', 'Rice / ration card'], ['other', 'Other']];
export const idLabel = (t: string) => (ID_TYPES.find(x => x[0] === t) || [t, t])[1];

/** Rupees in words, Indian system (lakh, crore). */
export function inWords(rupees: number): string {
  let n = Math.round(Math.abs(rupees)); if (!n) return 'Zero';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const t = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (x: number) => x < 20 ? a[x] : t[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const three = (x: number) => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  const out: string[] = [];
  for (const [v, w] of [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand']] as [number, string][]) {
    if (n >= v) { out.push((v === 10000000 ? inWords(Math.floor(n / v)) : two(Math.floor(n / v))) + ' ' + w); n %= v; }
  }
  if (n) out.push(three(n));
  return out.join(' ');
}
/** Today's date in India as YYYY-MM-DD. */
export const todayIST = () => istDay();
