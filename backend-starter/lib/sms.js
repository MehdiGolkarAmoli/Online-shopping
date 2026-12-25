export class ConsoleSmsService {
  async sendOtp(phoneNumber, code) {
    if (process.env.NODE_ENV === 'production') throw new Error('Console SMS is unavailable in production');
    if (process.env.SMS_DEV_LOG === 'true') console.info(`OTP for ${phoneNumber.slice(0,4)}***${phoneNumber.slice(-4)}: ${code}`);
  }
}
export function smsService() {
  if ((process.env.SMS_PROVIDER || 'console') === 'console') return new ConsoleSmsService();
  throw new Error('Configure a real SMS provider');
}
