import { NextRequest, NextResponse } from 'next/server';
import { getAdminMessaging } from '@/lib/firebaseAdmin';
import type { NotifyPayload } from '@shared/models';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

async function sendFcmPush(payload: NotifyPayload) {
  if (!payload.fcmToken) {
    return { channel: 'fcm', status: 'skipped', reason: 'No fcmToken provided' };
  }

  const messaging = getAdminMessaging();
  if (!messaging) {
    return { channel: 'fcm', status: 'skipped', reason: 'Firebase Admin env not configured' };
  }

  // Handle Expo Push Tokens vs native FCM device tokens transparently
  if (payload.fcmToken.startsWith('ExponentPushToken[')) {
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: payload.fcmToken,
        sound: 'default',
        title: payload.title,
        body: payload.body,
        data: {
          event: payload.event,
          orderId: payload.orderId ?? '',
          ticketId: payload.ticketId ?? '',
        },
      }),
    });
    const data = await res.json();
    return { channel: 'expo_push', status: res.ok ? 'sent' : 'failed', data };
  }

  const messageId = await messaging.send({
    token: payload.fcmToken,
    notification: {
      title: payload.title,
      body: payload.body,
    },
    data: {
      event: payload.event,
      orderId: payload.orderId ?? '',
      ticketId: payload.ticketId ?? '',
    },
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
        channelId: 'califnco-orders',
      },
    },
  });

  return { channel: 'fcm', status: 'sent', messageId };
}

async function sendEmailJs(payload: NotifyPayload) {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey) {
    return { channel: 'emailjs', status: 'skipped', reason: 'EmailJS env not configured' };
  }

  if (!payload.userEmail) {
    return { channel: 'emailjs', status: 'skipped', reason: 'No recipient email' };
  }

  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: privateKey,
      template_params: {
        to_email: payload.userEmail,
        to_name: payload.userName,
        subject: payload.title,
        message: payload.body,
        order_id: payload.orderId ?? payload.ticketId ?? 'N/A',
        total_amount: payload.totalAmount ? `₹${payload.totalAmount}` : '',
        status: payload.orderStatus ?? payload.dealerStatus ?? '',
      },
    }),
  });

  const detail = res.ok ? undefined : await res.text().catch(() => '');
  return {
    channel: 'emailjs',
    status: res.ok ? 'sent' : 'failed',
    httpStatus: res.status,
    ...(detail ? { detail } : {}),
  };
}

async function sendTextBeeSms(payload: NotifyPayload) {
  const apiKey = process.env.TEXTBEE_API_KEY;
  const deviceId = process.env.TEXTBEE_DEVICE_ID;

  if (
    !apiKey ||
    !deviceId ||
    apiKey.startsWith('your_') ||
    deviceId.startsWith('your_')
  ) {
    return { channel: 'textbee_sms', status: 'skipped', reason: 'TextBee env not configured' };
  }

  if (!payload.userPhone) {
    return { channel: 'textbee_sms', status: 'skipped', reason: 'No recipient phone' };
  }

  const formattedPhone = payload.userPhone.startsWith('+')
    ? payload.userPhone
    : `+91${payload.userPhone.replace(/\D/g, '').slice(-10)}`;

  const res = await fetch(
    `https://api.textbee.dev/api/v1/gateway/devices/${deviceId}/send-sms`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        recipients: [formattedPhone],
        message: `Califnco Aqua: ${payload.title} - ${payload.body}`,
      }),
    }
  );

  return {
    channel: 'textbee_sms',
    status: res.ok ? 'sent' : 'failed',
    httpStatus: res.status,
  };
}

/**
 * POST /api/notify
 * Dispatches FCM/Expo Push, EmailJS email, and TextBee SMS concurrently
 * without blocking if any single third-party channel is unconfigured or slow.
 */
export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as NotifyPayload;

    if (!payload?.title || !payload?.body) {
      return NextResponse.json(
        { error: 'Missing required title or body in notify payload' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const results = await Promise.allSettled([
      sendFcmPush(payload),
      sendEmailJs(payload),
      sendTextBeeSms(payload),
    ]);

    const summary = results.map((result, idx) => {
      const names = ['push', 'email', 'sms'];
      if (result.status === 'fulfilled') {
        return result.value;
      }
      return {
        channel: names[idx],
        status: 'error',
        error: result.reason instanceof Error ? result.reason.message : String(result.reason),
      };
    });

    return NextResponse.json(
      { ok: true, summary },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Notification dispatch failed',
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
