import { NextRequest, NextResponse } from 'next/server';
import { PublishCommand } from '@aws-sdk/client-sns';
import snsClient from '@/lib/snsClient';
import { otpStore } from '@/lib/otpStore'; // ← ADD THIS IMPORT

// DELETE THIS LINE - we're importing it now
// const otpStore = new Map<string, { code: string; expiresAt: number; attempts: number }>();

// Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Clean phone number to E.164 format (supports US and India)
function cleanPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[\s()-]/g, '');
  
  // Already in E.164 format
  if (cleaned.startsWith('+')) return cleaned;
  
  // US number handling
  if (cleaned.startsWith('1') && cleaned.length === 11) return `+${cleaned}`;
  if (cleaned.length === 10 && /^[2-9]/.test(cleaned)) return `+1${cleaned}`;
  
  // Indian number handling
  if (cleaned.startsWith('91') && cleaned.length === 12) return `+${cleaned}`;
  if (cleaned.length === 10 && /^[6-9]/.test(cleaned)) return `+91${cleaned}`;
  
  return cleaned;
}

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, type } = await request.json();

    if (!phoneNumber || !type) {
      return NextResponse.json(
        { error: 'Phone number and type are required' },
        { status: 400 }
      );
    }

    const cleanedPhone = cleanPhoneNumber(phoneNumber);
    console.log(`[OTP SEND] Cleaned phone: ${cleanedPhone}`);

    // Validate E.164 format
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    if (!e164Regex.test(cleanedPhone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    // Rate limiting: Check if OTP was sent recently
    const existing = otpStore.get(cleanedPhone);
    if (existing && existing.expiresAt > Date.now()) {
      const remainingTime = Math.ceil((existing.expiresAt - Date.now()) / 1000);
      if (remainingTime > 240) { // If more than 4 minutes remaining, don't resend
        return NextResponse.json(
          { error: `Please wait ${remainingTime} seconds before requesting a new code` },
          { status: 429 }
        );
      }
    }

    // Generate OTP (5 minutes expiry)
    const otp = generateOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Store OTP
    otpStore.set(cleanedPhone, {
      code: otp,
      expiresAt,
      attempts: 0
    });

    console.log(`[OTP SEND] Stored OTP for ${cleanedPhone}: ${otp}, expires ${new Date(expiresAt).toISOString()}`);

    // Send SMS via AWS SNS
    const message = `Your verification code is: ${otp}\n\nThis code expires in 5 minutes.\n\nDo not share this code with anyone.`;

    const params = {
      Message: message,
      PhoneNumber: cleanedPhone,
      MessageAttributes: {
        'AWS.SNS.SMS.SMSType': {
          DataType: 'String',
          StringValue: 'Transactional',
        },
      },
    };

    const command = new PublishCommand(params);
    const result = await snsClient.send(command);

    console.log(`[OTP SEND] SMS sent successfully, MessageId: ${result.MessageId}`);

    return NextResponse.json({
      success: true,
      message: 'Verification code sent successfully',
      expiresIn: 300, // seconds
      // Include OTP in development for testing
      ...(process.env.NODE_ENV === 'development' && { debug: { otp, cleanedPhone } })
    });

  } catch (err: any) {
    console.error('[OTP SEND] Error:', err);

    if (err.name === 'InvalidParameterException') {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to send verification code', details: err.message },
      { status: 500 }
    );
  }
}

// DELETE THIS ENTIRE setInterval - it's now handled in otpStore.ts
// setInterval(() => {
//   const now = Date.now();
//   for (const [phone, data] of Array.from(otpStore.entries())) {
//     if (data.expiresAt < now) {
//       otpStore.delete(phone);
//     }
//   }
// }, 10 * 60 * 1000);
