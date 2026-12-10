import { describe, it, expect } from 'vitest';
import { fmtDate, dmy, istDay, ageOf, inr, inWords, validAadhaar, validMobile } from '@/lib/format';
import { fillTemplate, waLink } from '@/lib/messages';

describe('India time (bug B2/B3: servers run on UTC)', () => {
  // 1:30 am on 11 Dec in India = 20:00 UTC on 10 Dec
  const lateNight = '2026-12-10T20:00:00Z';

  it('shows the India date for a payment made after midnight', () => {
    expect(fmtDate(lateNight)).toBe('11 Dec 2026');
    expect(dmy(lateNight)).toBe('11-12-2026');
    expect(istDay(new Date(lateNight))).toBe('2026-12-11');
  });

  it('keeps date-only values on the same calendar day', () => {
    expect(fmtDate('2026-12-10')).toBe('10 Dec 2026');
    expect(dmy('2026-01-31')).toBe('31-01-2026');
  });

  it('works out age on the India date', () => {
    expect(ageOf('1980-12-11', '2026-12-10')).toBe(45);
    expect(ageOf('1980-12-10', '2026-12-10')).toBe(46);
    expect(ageOf(null)).toBeNull();
  });
});

describe('money and IDs', () => {
  it('formats paise as rupees, Indian style', () => {
    expect(inr(12345600)).toBe('₹1,23,456');
    expect(inr(null)).toBe('₹0');
  });
  it('writes amounts in words with lakh and crore', () => {
    expect(inWords(125050)).toBe('One Lakh Twenty Five Thousand Fifty');
    expect(inWords(0)).toBe('Zero');
  });
  it('checks Aadhaar (Verhoeff) and mobile numbers', () => {
    expect(validAadhaar('234123412346')).toBe(true);
    expect(validAadhaar('234123412347')).toBe(false);
    expect(validMobile('9876543210')).toBe(true);
    expect(validMobile('5876543210')).toBe(false);
  });
});

describe('messages', () => {
  it('fills templates with India dates and leaves unknown placeholders', () => {
    const t = fillTemplate('{name}: {bookingId} on {serviceDate}, balance ₹{balance} {unknown}',
      { number: 'AGS-TTD-101226-0001', service_date: '2026-12-24', total: 50000, paid: 20000, details: {} }, { name: 'Ravi' }, {});
    expect(t).toBe('Ravi: AGS-TTD-101226-0001 on 24-12-2026, balance ₹300 {unknown}');
  });
  it('builds a WhatsApp link for an Indian number', () => {
    expect(waLink('+91 98765 43210', 'Hi')).toBe('https://wa.me/919876543210?text=Hi');
    expect(waLink(null, 'Hi')).toBeNull();
  });
});
