const number = (name, fallback) => {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`Invalid ${name}`);
  return value;
};
export const config = {
  otpTtl: number('OTP_TTL',180), cooldown: number('OTP_COOLDOWN',120), attempts: number('OTP_ATTEMPTS',3),
  otpPhoneHour: number('OTP_PHONE_HOURLY_LIMIT',5), otpPhoneDay: number('OTP_PHONE_DAILY_LIMIT',10), otpIpHour: number('OTP_IP_HOURLY_LIMIT',20),
  identifyIp: number('IDENTIFY_IP_LIMIT',30), identifyPhone: number('IDENTIFY_PHONE_LIMIT',10), identifyWindow: number('IDENTIFY_WINDOW',600),
  loginIp: number('LOGIN_IP_LIMIT',30), loginWindow: number('LOGIN_WINDOW',900), loginFailures: number('LOGIN_FAILURE_LIMIT',5), loginLockout: number('LOGIN_LOCKOUT',900),
  sessionTtl: number('SESSION_TTL',2592000), sessionAbsolute: number('SESSION_ABSOLUTE_TTL',7776000), resetTtl: number('RESET_TTL',600)
};
