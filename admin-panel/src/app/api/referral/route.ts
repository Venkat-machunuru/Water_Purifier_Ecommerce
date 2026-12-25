import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { REFERRAL_REWARD_POINTS } from '@shared/utils';

async function verifyFirebaseIdToken(idToken: string): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return null;

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!res.ok) return null;

  const data = (await res.json()) as {
    users?: Array<{ localId?: string }>;
  };
  return data?.users?.[0]?.localId || null;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

interface ReferralRequestBody {
  action: 'validate' | 'apply';
  code?: string;
  excludeUid?: string;
}

/**
 * POST /api/referral
 * Handles referral code validation and atomic reward crediting server-side
 * via Firebase Admin SDK so client firestore.rules can keep users/{uid} private
 * and prevent users from modifying another user's rewardPoints.
 */
export async function POST(req: NextRequest) {
  try {
    const db = getAdminFirestore();
    if (!db) {
      return NextResponse.json(
        { ok: false, error: 'Firebase Admin SDK not configured on server' },
        { status: 503, headers: CORS_HEADERS }
      );
    }

    const body = (await req.json()) as ReferralRequestBody;
    const code = (body?.code || '').trim().toUpperCase();

    if (!code) {
      return NextResponse.json(
        { ok: false, valid: false, error: 'Referral code is required' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (body.action === 'validate') {
      const snap = await db
        .collection('users')
        .where('referralCode', '==', code)
        .limit(1)
        .get();

      if (snap.empty) {
        return NextResponse.json(
          { ok: true, valid: false },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const referrerUid = snap.docs[0].id;
      if (body.excludeUid && referrerUid === body.excludeUid) {
        return NextResponse.json(
          { ok: true, valid: false, reason: 'SELF_REFERRAL' },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { ok: true, valid: true },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    if (body.action === 'apply') {
      const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
      if (!apiKey) {
        return NextResponse.json(
          { ok: false, error: 'Firebase Auth API key not configured' },
          { status: 503, headers: CORS_HEADERS }
        );
      }

      const authHeader = req.headers.get('authorization') || '';
      const idToken = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

      if (!idToken) {
        return NextResponse.json(
          { ok: false, error: 'Missing Authorization Bearer token' },
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const refereeUid = await verifyFirebaseIdToken(idToken);
      if (!refereeUid) {
        return NextResponse.json(
          { ok: false, error: 'Invalid or expired auth token' },
          { status: 401, headers: CORS_HEADERS }
        );
      }

      const referrerSnap = await db
        .collection('users')
        .where('referralCode', '==', code)
        .limit(1)
        .get();

      if (referrerSnap.empty) {
        return NextResponse.json(
          { ok: true, credited: false, reason: 'CODE_NOT_FOUND' },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      const referrerDoc = referrerSnap.docs[0];
      if (referrerDoc.id === refereeUid) {
        return NextResponse.json(
          { ok: true, credited: false, reason: 'SELF_REFERRAL' },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      // Deterministic ID prevents duplicate referral credits for the same user+code
      const referralRef = db
        .collection('referrals')
        .doc(`${refereeUid}_${code}`);
      const referrerRef = db.collection('users').doc(referrerDoc.id);

      const credited = await db.runTransaction(async (tx) => {
        const existing = await tx.get(referralRef);
        if (existing.exists) {
          return false;
        }
        tx.set(referralRef, {
          referrerUid: referrerDoc.id,
          refereeUid,
          referralCode: code,
          rewardAmount: REFERRAL_REWARD_POINTS,
          status: 'CREDITED',
          createdAt: FieldValue.serverTimestamp(),
        });
        tx.update(referrerRef, {
          rewardPoints: FieldValue.increment(REFERRAL_REWARD_POINTS),
        });
        return true;
      });

      return NextResponse.json(
        { ok: true, credited },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: false, error: 'Invalid action; expected "validate" or "apply"' },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : 'Referral request failed',
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
