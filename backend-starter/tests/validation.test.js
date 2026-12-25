import { describe, it, expect } from 'vitest';
import { normalizePhone, validPhone } from '../lib/validation';
describe('phone validation', () => {
  it('normalizes permitted digits and whitespace', () => { expect(normalizePhone(' ۰۹۱۲۳۴۵۶۷۸۹ ')).toBe('09123456789'); expect(normalizePhone('٠٩١٢٣٤٥٦٧٨٩')).toBe('09123456789'); });
  it('accepts only local Iranian numbers', () => { expect(validPhone('09123456789')).toBe(true); for (const phone of ['9123456789','+989123456789','00989123456789','0912345678','091234567890','0912345678a','0912 3456789']) expect(validPhone(phone)).toBe(false); });
});
