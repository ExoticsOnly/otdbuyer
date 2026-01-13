import { PublishCommand } from '@aws-sdk/client-sns';
import snsClient from '@/lib/snsClient';

interface SendSMSParams {
  phoneNumber: string;
  message: string;
  type?: 'Promotional' | 'Transactional';
}

export async function sendSMS({ phoneNumber, message, type = 'Transactional' }: SendSMSParams) {
  try {
    // Validate E.164 format (+919876543210)
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    if (!e164Regex.test(phoneNumber)) {
      console.error('[SMS] Invalid phone number format:', phoneNumber);
      return { success: false, error: 'Invalid phone number format' };
    }

    const params = {
      Message: message,
      PhoneNumber: phoneNumber,
      MessageAttributes: {
        'AWS.SNS.SMS.SMSType': {
          DataType: 'String',
          StringValue: type, // 'Transactional' for important alerts
        },
        'AWS.SNS.SMS.SenderID': {
          DataType: 'String',
          StringValue: 'YourApp', // Replace with your app name (max 11 chars)
        },
      },
    };

    const command = new PublishCommand(params);
    const result = await snsClient.send(command);

    console.log('[SMS] ✅ SMS sent successfully:', result.MessageId, 'to', phoneNumber);

    return {
      success: true,
      messageId: result.MessageId,
    };
  } catch (err: any) {
    console.error('[SMS] ❌ Error sending SMS:', err);

    // Log specific errors but don't throw
    if (err.name === 'InvalidParameterException') {
      console.error('[SMS] Invalid phone number or message format');
    } else if (err.name === 'AuthorizationErrorException') {
      console.error('[SMS] AWS authorization failed. Check IAM permissions.');
    } else if (err.name === 'OptedOutException') {
      console.error('[SMS] Phone number has opted out from receiving messages');
    }

    return {
      success: false,
      error: err.message,
    };
  }
}

// Format phone number to E.164 if needed
export function formatPhoneNumberToE164(phoneNumber: string, defaultCountryCode: string = '+91'): string {
  // Remove all spaces, dashes, and parentheses
  let cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');
  
  // If it starts with +, assume it's already in E.164
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  
  // If it starts with country code without +, add +
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return '+' + cleaned;
  }
  
  // If it's just a 10-digit number, add default country code
  if (cleaned.length === 10) {
    return defaultCountryCode + cleaned;
  }
  
  return cleaned;
}
