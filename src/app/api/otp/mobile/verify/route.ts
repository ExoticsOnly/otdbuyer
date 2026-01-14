import { NextRequest, NextResponse } from 'next/server';
import { otpStore } from '@/lib/otpStore';

// Remove these lines - they're causing the conflict:
// declare global {
//   var otpStore: Map<string, { code: string; expiresAt: number; attempts: number }>;
// }
// global.otpStore = global.otpStore || new Map();
// const otpStore = global.otpStore;

function cleanPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[\s()-]/g, '');
  
  if (cleaned.startsWith('+')) return cleaned;
  
  // US
  if (cleaned.startsWith('1') && cleaned.length === 11) return `+${cleaned}`;
  if (cleaned.length === 10 && /^[2-9]/.test(cleaned)) return `+1${cleaned}`;
  
  // India
  if (cleaned.startsWith('91') && cleaned.length === 12) return `+${cleaned}`;
  if (cleaned.length === 10 && /^[6-9]/.test(cleaned)) return `+91${cleaned}`;
  
  return cleaned;
}

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, code } = await request.json();

    if (!phoneNumber || !code) {
      return NextResponse.json(
        { error: 'Phone number and code are required' },
        { status: 400 }
      );
    }

    const cleanedPhone = cleanPhoneNumber(phoneNumber);
    console.log(`[OTP] Verifying code for ${cleanedPhone}`);

    const storedData = otpStore.get(cleanedPhone);

    // Check if OTP exists
    if (!storedData) {
      console.log(`[OTP] No OTP found in store for ${cleanedPhone}`);
      return NextResponse.json(
        { error: 'No verification code found. Please request a new code.' },
        { status: 400 }
      );
    }

    console.log(`[OTP] Found stored OTP for ${cleanedPhone}:`, {
      hasCode: !!storedData.code,
      expiresAt: new Date(storedData.expiresAt).toISOString(),
      attempts: storedData.attempts,
      isExpired: storedData.expiresAt < Date.now()
    });

    // Check if OTP expired
    if (storedData.expiresAt < Date.now()) {
      console.log(`[OTP] OTP expired for ${cleanedPhone}`);
      otpStore.delete(cleanedPhone);
      return NextResponse.json(
        { error: 'Verification code has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    // Check attempts (max 3 attempts)
    if (storedData.attempts >= 3) {
      console.log(`[OTP] Max attempts reached for ${cleanedPhone}`);
      otpStore.delete(cleanedPhone);
      return NextResponse.json(
        { error: 'Too many failed attempts. Please request a new code.' },
        { status: 429 }
      );
    }

    // Verify OTP
    if (storedData.code !== code.trim()) {
      storedData.attempts += 1;
      otpStore.set(cleanedPhone, storedData);

      const remainingAttempts = 3 - storedData.attempts;
      console.log(`[OTP] Invalid code for ${cleanedPhone}, ${remainingAttempts} attempts remaining`);
      
      return NextResponse.json(
        { 
          error: `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining.`,
          remainingAttempts 
        },
        { status: 400 }
      );
    }

    // Success - remove OTP
    console.log(`[OTP] Successfully verified ${cleanedPhone}`);
    otpStore.delete(cleanedPhone);

    return NextResponse.json({
      success: true,
      message: 'Phone number verified successfully'
    });

  } catch (err: any) {
    console.error('[OTP] Error verifying OTP:', err);
    return NextResponse.json(
      { error: 'Failed to verify code', details: err.message },
      { status: 500 }
    );
  }
}
