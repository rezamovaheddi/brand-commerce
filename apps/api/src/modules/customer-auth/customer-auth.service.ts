import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { calculateLoyaltyTier } from '@bc/domain';
import { PrismaService } from '../../prisma/prisma.service';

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

  constructor(private readonly prisma: PrismaService) {}

  private generateReferralCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'DL-';
    const bytes = randomBytes(6);
    for (let i = 0; i < 6; i++) {
      code += chars[bytes[i]! % chars.length];
    }
    return code;
  }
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

  async verifyOtp(
    rawPhone: string,
    rawCode: string,
    opts?: { fullName?: string; referralCode?: string },
  ): Promise<{
    ok: true;
    phone: string;
    token: string;
    expiresAt: string;
    isNewUser: boolean;
    loyaltyPoints: number;
    loyaltyTier: string;
    referralCode: string | null;
  }> {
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

    const WELCOME_POINTS = 50;
    const cleanFullName = opts?.fullName?.trim() || undefined;
    const cleanReferralCode = opts?.referralCode?.trim().toUpperCase() || undefined;

    const { profile, isNewUser } = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.customerProfile.findUnique({ where: { phone } });
      if (!existing) {
        const newRefCode = this.generateReferralCode();
        let referredByCode: string | null = null;
        let referrerId: string | null = null;

        if (cleanReferralCode) {
          const referrer = await tx.customerProfile.findUnique({
            where: { referralCode: cleanReferralCode },
          });
          if (referrer && referrer.phone !== phone) {
            referredByCode = referrer.referralCode;
            referrerId = referrer.id;
            const nextReferrerLifetime = referrer.lifetimeEarnedPoints + 100;
            await tx.customerProfile.update({
              where: { id: referrer.id },
              data: {
                loyaltyPoints: { increment: 100 },
                lifetimeEarnedPoints: nextReferrerLifetime,
                loyaltyTier: calculateLoyaltyTier(nextReferrerLifetime),
              },
            });
            await tx.loyaltyLedger.create({
              data: {
                customerId: referrer.id,
                deltaPoints: 100,
                reason: 'REFERRAL_BONUS',
                refType: 'referral',
                refId: phone,
                note: `پاداش معرفی دوست (${phone})`,
              },
            });
          }
        }

        const totalInitialPoints = WELCOME_POINTS + (referrerId ? 50 : 0);
        const created = await tx.customerProfile.create({
          data: {
            phone,
            fullName: cleanFullName ?? null,
            referralCode: newRefCode,
            referredByCode,
            loyaltyPoints: totalInitialPoints,
            lifetimeEarnedPoints: totalInitialPoints,
            loyaltyTier: calculateLoyaltyTier(totalInitialPoints),
          },
        });
        await tx.loyaltyLedger.create({
          data: {
            customerId: created.id,
            deltaPoints: WELCOME_POINTS,
            reason: 'REGISTRATION_WELCOME',
            refType: 'customer_auth',
            refId: phone,
            note: 'هدیه خوش‌آمدگویی ثبت‌نام در درمالایت',
          },
        });
        if (referrerId && referredByCode) {
          await tx.loyaltyLedger.create({
            data: {
              customerId: created.id,
              deltaPoints: 50,
              reason: 'REFERRAL_WELCOME',
              refType: 'referral',
              refId: referredByCode,
              note: `هدیه ثبت‌نام با کد معرف ${referredByCode}`,
            },
          });
        }
        return { profile: created, isNewUser: true };
      }

      const nextRefCode = existing.referralCode ?? this.generateReferralCode();
      const updated =
        cleanFullName || !existing.referralCode
          ? await tx.customerProfile.update({
              where: { id: existing.id },
              data: {
                ...(cleanFullName ? { fullName: cleanFullName } : {}),
                ...(!existing.referralCode ? { referralCode: nextRefCode } : {}),
              },
            })
          : existing;
      return { profile: updated, isNewUser: false };
    });

    const exp = Date.now() + SESSION_TTL_MS;
    const token = this.signToken({ phone, exp });
    return {
      ok: true,
      phone,
      token,
      expiresAt: new Date(exp).toISOString(),
      isNewUser,
      loyaltyPoints: profile.loyaltyPoints,
      loyaltyTier: profile.loyaltyTier,
      referralCode: profile.referralCode,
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

  async getCustomerPrefs(rawPhone: string): Promise<CustomerPrefsRecord> {
    const phone = this.normalizePhone(rawPhone);
    const profile = await this.prisma.customerProfile.findUnique({ where: { phone } });
    if (!profile) {
      return {
        wishlist: [],
        addresses: [],
        skinProfile: null,
        updatedAt: new Date(0).toISOString(),
      };
    }
    const notesObj =
      profile.notesJson && typeof profile.notesJson === 'object' && !Array.isArray(profile.notesJson)
        ? (profile.notesJson as Record<string, unknown>)
        : {};
    const skinProfile =
      notesObj.skinProfile && typeof notesObj.skinProfile === 'object' && !Array.isArray(notesObj.skinProfile)
        ? (notesObj.skinProfile as Record<string, unknown>)
        : null;
    return {
      wishlist: Array.isArray(profile.wishlistSlugsJson) ? (profile.wishlistSlugsJson as unknown[]) : [],
      addresses: Array.isArray(profile.addressesJson) ? (profile.addressesJson as unknown[]) : [],
      skinProfile,
      updatedAt: profile.updatedAt.toISOString(),
    };
  }

  async saveCustomerPrefs(
    rawPhone: string,
    prefs: Partial<Omit<CustomerPrefsRecord, 'updatedAt'>>,
  ): Promise<CustomerPrefsRecord> {
    const phone = this.normalizePhone(rawPhone);
    const existingProfile = await this.prisma.customerProfile.findUnique({ where: { phone } });
    const existingPrefs = await this.getCustomerPrefs(phone);

    const nextWishlist = Array.isArray(prefs.wishlist) ? prefs.wishlist : existingPrefs.wishlist;
    const nextAddresses = Array.isArray(prefs.addresses) ? prefs.addresses : existingPrefs.addresses;
    const nextSkinProfile =
      prefs.skinProfile !== undefined ? prefs.skinProfile : existingPrefs.skinProfile;

    const existingNotes =
      existingProfile?.notesJson &&
      typeof existingProfile.notesJson === 'object' &&
      !Array.isArray(existingProfile.notesJson)
        ? (existingProfile.notesJson as Record<string, unknown>)
        : {};
    const nextNotes = {
      ...existingNotes,
      skinProfile: nextSkinProfile,
    };

    const skinType =
      nextSkinProfile && typeof nextSkinProfile.skinType === 'string'
        ? nextSkinProfile.skinType
        : undefined;

    const saved = await this.prisma.customerProfile.upsert({
      where: { phone },
      update: {
        wishlistSlugsJson: nextWishlist as Prisma.InputJsonValue,
        addressesJson: nextAddresses as Prisma.InputJsonValue,
        notesJson: nextNotes as Prisma.InputJsonValue,
        ...(skinType !== undefined ? { skinType } : {}),
      },
      create: {
        phone,
        referralCode: this.generateReferralCode(),
        wishlistSlugsJson: nextWishlist as Prisma.InputJsonValue,
        addressesJson: nextAddresses as Prisma.InputJsonValue,
        notesJson: nextNotes as Prisma.InputJsonValue,
        ...(skinType !== undefined ? { skinType } : {}),
      },
    });

    return {
      wishlist: Array.isArray(saved.wishlistSlugsJson) ? (saved.wishlistSlugsJson as unknown[]) : [],
      addresses: Array.isArray(saved.addressesJson) ? (saved.addressesJson as unknown[]) : [],
      skinProfile: nextSkinProfile,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }
}
