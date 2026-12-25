import { NextRequest, NextResponse } from 'next/server';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * POST /api/razorpay
 * Creates a Razorpay Test Mode order via REST API so RAZORPAY_KEY_SECRET
 * never leaves the server. Falls back cleanly to direct Standard Checkout
 * parameters if secret is not yet configured.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      amountInr: number;
      receipt: string;
    };

    if (!body?.amountInr || body.amountInr <= 0) {
      return NextResponse.json(
        { error: 'Invalid amountInr' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const amountPaise = Math.round(body.amountInr * 100);
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          ok: true,
          mode: 'client_checkout_only',
          orderId: null,
          amountPaise,
          currency: 'INR',
          keyId: keyId || 'rzp_test_placeholder',
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: body.receipt,
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { ok: false, error: data?.error?.description || 'Razorpay API error' },
        { status: rzpRes.status, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: 'server_order',
        orderId: data.id,
        amountPaise: data.amount,
        currency: data.currency,
        keyId,
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to create Razorpay order',
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
