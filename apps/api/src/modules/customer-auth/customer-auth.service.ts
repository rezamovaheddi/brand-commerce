import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

interface OtpEntry {
  code: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export interface CustomerPrefsRecord {
  wishlist: unknown[];
  addresses: unknown[];
  skinProfile: Record<string, unknown> | null;
  updatedAt: string;
}

@Injectable()
export class CustomerAuthService {
  private readonly otpStore = new Map<string, OtpEntry>();
  private readonly prefsStore = new Map<string, CustomerPrefsRecord>();

  private getSecret(): string {
    const secret = process.env.CUSTOMER_AUTH_SECRET || process.env.ADMIN_API_KEY;
    if (secret) {
      return secret;
    }
    if (process.env.NODE_ENV === 'production') {
      throw new Error('CUSTOMER_AUTH_SECRET (or ADMIN_API_KEY) must be configured in production.');
    }
    return 'dermalight-customer-dev-secret';
  }

  private cleanupExpiredOtps(now: number): void {
    for (const [phone, entry] of this.otpStore.entries()) {
      if (now > entry.expiresAt) {
        this.otpStore.delete(phone);
      }
    }
  }

  normalizePhone(raw: string): string {
    const digits = raw
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/\D/g, '');
    if (digits.startsWith('98') && digits.length === 12) {
      return `0${digits.slice(2)}`;
    }
    return digits;
  }

  requestOtp(rawPhone: string): { ok: true; phone: string; expiresInSec: number; devOtp?: string } {
    const phone = this.normalizePhone(rawPhone);
    if (!/^09\d{9}$/.test(phone)) {
      throw new BadRequestException('شماره موبایل معتبر نیست (باید با ۰۹ شروع شود و ۱۱ رقم باشد).');
    }

    const now = Date.now();
    this.cleanupExpiredOtps(now);
    const existing = this.otpStore.get(phone);
    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      throw new BadRequestException(`لطفاً ${waitSec} ثانیه دیگر برای ارسال مجدد کد صبر کنید.`);
    }

    const code = String(randomInt(100000, 999999));
    this.otpStore.set(phone, {
      code,
      expiresAt: now + OTP_TTL_MS,
      lastSentAt: now,
      attempts: 0,
    });

    const isProd = process.env.NODE_ENV === 'production';
    return {
      ok: true,
      phone,
      expiresInSec: Math.floor(OTP_TTL_MS / 1000),
      ...(isProd ? {} : { devOtp: code }),
    };
  }

  verifyOtp(rawPhone: string, rawCode: string): { ok: true; phone: string; token: string; expiresAt: string } {
    const phone = this.normalizePhone(rawPhone);
    const code = rawCode
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .trim();

    const entry = this.otpStore.get(phone);
    if (!entry || Date.now() > entry.expiresAt) {
      this.otpStore.delete(phone);
      throw new UnauthorizedException('کد تأیید منقضی شده یا درخواست نشده است.');
    }

    entry.attempts += 1;
    if (entry.attempts > MAX_OTP_ATTEMPTS) {
      this.otpStore.delete(phone);
      throw new UnauthorizedException('تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً کد جدید درخواست کنید.');
    }

    if (entry.code !== code) {
      throw new UnauthorizedException('کد تأیید واردشده نادرست است.');
    }

    this.otpStore.delete(phone);
    const exp = Date.now() + SESSION_TTL_MS;
    const token = this.signToken({ phone, exp });
    return {
      ok: true,
      phone,
      token,
      expiresAt: new Date(exp).toISOString(),
    };
  }

  signToken(payload: { phone: string; exp: number }): string {
    const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = createHmac('sha256', this.getSecret()).update(data).digest('base64url');
    return `${data}.${sig}`;
  }

  verifyToken(token: string | undefined | null): { phone: string; exp: number } | null {
    if (!token || !token.includes('.')) return null;
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;

    const expected = createHmac('sha256', this.getSecret()).update(data).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    try {
      const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as { phone?: string; exp?: number };
      if (!parsed.phone || !parsed.exp || Date.now() > parsed.exp) {
        return null;
      }
      return { phone: parsed.phone, exp: parsed.exp };
    } catch {
      return null;
    }
  }

  getCustomerPrefs(phone: string): CustomerPrefsRecord {
    return (
      this.prefsStore.get(phone) ?? {
        wishlist: [],
        addresses: [],
        skinProfile: null,
        updatedAt: new Date(0).toISOString(),
      }
    );
  }

  saveCustomerPrefs(
    phone: string,
    prefs: Partial<Omit<CustomerPrefsRecord, 'updatedAt'>>,
  ): CustomerPrefsRecord {
    const existing = this.getCustomerPrefs(phone);
    const next: CustomerPrefsRecord = {
      wishlist: Array.isArray(prefs.wishlist) ? prefs.wishlist : existing.wishlist,
      addresses: Array.isArray(prefs.addresses) ? prefs.addresses : existing.addresses,
      skinProfile:
        prefs.skinProfile !== undefined ? prefs.skinProfile : existing.skinProfile,
      updatedAt: new Date().toISOString(),
    };
    this.prefsStore.set(phone, next);
    return next;
  }
}
