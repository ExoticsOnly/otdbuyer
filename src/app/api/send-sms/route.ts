import { PublishCommand } from '@aws-sdk/client-sns';
import snsClient from '@/lib/snsClient';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { phoneNumber, message } = await request.json();

        // Validate input
        if (!phoneNumber || !message) {
            return NextResponse.json(
                { error: 'Missing required fields: phoneNumber and message' },
                { status: 400 }
            );
        }

        // Validate E.164 format (+919876543210)
        const e164Regex = /^\+[1-9]\d{1,14}$/;
        if (!e164Regex.test(phoneNumber)) {
            return NextResponse.json(
                { error: 'Phone number must be in E.164 format (e.g., +919876543210)' },
                { status: 400 }
            );
        }

        const params = {
            Message: message,
            PhoneNumber: phoneNumber,
            MessageAttributes: {
                'AWS.SNS.SMS.SMSType': {
                    DataType: 'String',
                    StringValue: 'Promotional', // Use 'Transactional' for OTP/alerts
                },
            },
        };

        const command = new PublishCommand(params);
        const result = await snsClient.send(command);

        console.log('SMS sent successfully:', result.MessageId);

        return NextResponse.json({
            success: true,
            messageId: result.MessageId,
        });
    } catch (err: any) {
        console.error('Error sending SMS:', err);

        // Handle specific AWS errors
        if (err.name === 'InvalidParameterException') {
            return NextResponse.json(
                { error: 'Invalid phone number or message format' },
                { status: 400 }
            );
        }

        if (err.name === 'AuthorizationErrorException') {
            return NextResponse.json(
                { error: 'AWS authorization failed. Check IAM permissions.' },
                { status: 500 }
            );
        }

        if (err.name === 'OptedOutException') {
            return NextResponse.json(
                { error: 'Phone number has opted out from receiving messages' },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to send SMS', details: err.message },
            { status: 500 }
        );
    }
}
