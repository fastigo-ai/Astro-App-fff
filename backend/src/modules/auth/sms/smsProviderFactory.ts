import { ISmsProvider, SendOtpResult, VerifyOtpResult } from './smsProvider.interface';
import { mockSmsProvider } from './mockSmsProvider';
import { twilioSmsProvider } from './twilioSmsProvider';

const fallbackPhones = new Set<string>();

function normalizeKey(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10) || phone.trim();
}

const resilientSmsProvider: ISmsProvider = {
  name: 'twilio-with-fallback',

  async sendOtp(phone: string, otp: string): Promise<SendOtpResult> {
    const forceMock = process.env.SMS_PROVIDER === 'mock';
    const key = normalizeKey(phone);

    if (!forceMock && twilioSmsProvider.isConfigured()) {
      try {
        const res = await twilioSmsProvider.sendOtp(phone, otp);
        if (res.success) {
          fallbackPhones.delete(key);
          return res;
        }
        console.warn(`[SMS Fallback] Twilio sendOtp returned failure (${res.message}). Falling back to backend OTP.`);
      } catch (err: any) {
        console.warn(`[SMS Fallback] Twilio sendOtp threw (${err?.message || err}). Falling back to backend OTP.`);
      }
    }

    fallbackPhones.add(key);
    const fallbackRes = await mockSmsProvider.sendOtp(phone, otp);
    return {
      ...fallbackRes,
      provider: forceMock ? 'mock' : 'backend-fallback',
    };
  },

  async verifyOtp(phone: string, otp: string): Promise<VerifyOtpResult> {
    const forceMock = process.env.SMS_PROVIDER === 'mock';
    const key = normalizeKey(phone);

    if (!forceMock && twilioSmsProvider.isConfigured() && !fallbackPhones.has(key)) {
      try {
        const res = await twilioSmsProvider.verifyOtp(phone, otp);
        if (res.valid) return res;
      } catch (err: any) {
        console.warn(`[SMS Fallback] Twilio verifyOtp error (${err?.message || err}). Trying backend OTP.`);
      }
    }

    return mockSmsProvider.verifyOtp(phone, otp);
  },
};

export function getSmsProvider(): ISmsProvider {
  return resilientSmsProvider;
}

export const smsProvider: ISmsProvider = getSmsProvider();

