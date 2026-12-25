export function normalizeDigits(value) {
  return String(value ?? '').replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 1776 ? 1776 : 1632)));
}
export function normalizePhone(value) {
  return normalizeDigits(value).trim();
}
export function validPhone(value) {
  return /^09\d{9}$/.test(value);
}
export function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 128 && !['password', 'password123', '12345678', '123456789', 'qwerty123', '11111111'].includes(value.toLowerCase());
}
