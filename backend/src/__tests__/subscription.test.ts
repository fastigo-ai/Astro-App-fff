import assert from 'assert';
import http from 'http';
import jwt from 'jsonwebtoken';
import app from '../app';
import { JWT_SECRET } from '../shared/config/constants';
import {
  PaymentsCollection,
  SubscriptionsCollection,
  UserJourneysCollection,
} from '../shared/db/dbStore';

const TEST_PHONE = '9811122233';
const TRIAL_PHONE = '9811122244';
const EXPIRED_PHONE = '9811122255';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`  ✅ PASS: ${name}`);
    passed++;
  } catch (err: any) {
    console.error(`  ❌ FAIL: ${name} -> ${err.message}`);
    failed++;
  }
}

function makeRequest(
  baseUrl: string,
  method: string,
  path: string,
  body?: Record<string, any>,
  token?: string,
  extraHeaders?: Record<string, string>
): Promise<{ status: number; headers: http.IncomingHttpHeaders; data: any }> {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const payload = body ? JSON.stringify(body) : undefined;
    const headers: Record<string, string> = { ...(extraHeaders || {}) };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload).toString();
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => (raw += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode || 500, headers: res.headers, data: JSON.parse(raw) });
        } catch {
          resolve({ status: res.statusCode || 500, headers: res.headers, data: raw });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function cleanup() {
  const testPhones = new Set([TEST_PHONE, TRIAL_PHONE, EXPIRED_PHONE]);
  SubscriptionsCollection.write(
    SubscriptionsCollection.read().filter((s) => !testPhones.has(s.phone))
  );
  PaymentsCollection.write(
    PaymentsCollection.read().filter((p) => !testPhones.has(p.phone))
  );
  UserJourneysCollection.write(
    UserJourneysCollection.read().filter((j) => !testPhones.has(j.phone))
  );
}

async function run() {
  console.log('\n🧪 Starting Comprehensive Subscription & Payment Verification Tests...\n');
  cleanup();

  const server = app.listen(0);
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const req = (
    method: string,
    path: string,
    body?: any,
    token?: string,
    extraHeaders?: Record<string, string>
  ) => makeRequest(baseUrl, method, path, body, token, extraHeaders);

  const testToken = jwt.sign(
    { id: `usr_${TEST_PHONE}`, userId: `usr_${TEST_PHONE}`, phone: TEST_PHONE, role: 'user' },
    JWT_SECRET
  );
  const trialToken = jwt.sign(
    { id: `usr_${TRIAL_PHONE}`, userId: `usr_${TRIAL_PHONE}`, phone: TRIAL_PHONE, role: 'user' },
    JWT_SECRET
  );

  let createdOrderId = '';
  const paymentId = `pay_subtest_${Date.now()}`;

  try {
    await test('1. GET /plans returns prorated Garbh Sanskar plans for pregnant stage', async () => {
      const res = await req('GET', '/api/v1/subscription/plans?stage=pregnant&month=7');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.success, true);
      assert.strictEqual(res.data.data.userStage, 'pregnant');
      assert.strictEqual(res.data.data.remainingMonths, 3);
      assert.ok(Array.isArray(res.data.data.plans) && res.data.data.plans.length === 2);
    });

    await test('2. POST /razorpay/create-order creates order using authenticated user token', async () => {
      const res = await req(
        'POST',
        '/api/v1/subscription/razorpay/create-order',
        { planId: 'garbhsanskar-utkarsh', tier: 'full', amount: 1799, month: 7 },
        testToken
      );
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.success, true);
      assert.ok(res.data.data.orderId);
      assert.strictEqual(res.data.data.amountInPaise, 179900);
      createdOrderId = res.data.data.orderId;
    });

    await test('3. POST /razorpay/verify-payment rejects invalid signature with 400', async () => {
      const res = await req(
        'POST',
        '/api/v1/subscription/razorpay/verify-payment',
        {
          razorpay_order_id: createdOrderId,
          razorpay_payment_id: `pay_bad_${Date.now()}`,
          razorpay_signature: 'invalid_tampered_sig',
          planId: 'garbhsanskar-utkarsh',
          amount: 1799,
        },
        testToken
      );
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.data.success, false);
    });

    await test('4. POST /razorpay/verify-payment accepts mock_sig_ fallback and activates subscription atomically', async () => {
      const res = await req(
        'POST',
        '/api/v1/subscription/razorpay/verify-payment',
        {
          razorpay_order_id: createdOrderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: `mock_sig_${Date.now()}_razorpay_verified`,
          planId: 'garbhsanskar-utkarsh',
          tier: 'full',
          planName: 'Utkarsh',
          amount: 1799,
          durationMonths: 3,
          programId: 'garbh_sanskar',
          unlockedModules: ['kicks', 'activities', 'diet'],
        },
        testToken
      );
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.success, true);
      assert.strictEqual(res.data.data.subscription.phone, TEST_PHONE);
      assert.strictEqual(res.data.data.subscription.status, 'active');
    });

    await test('5. Duplicate verify-payment with same paymentId is idempotent', async () => {
      const beforeCount = SubscriptionsCollection.read().filter((s) => s.phone === TEST_PHONE).length;
      const res = await req(
        'POST',
        '/api/v1/subscription/razorpay/verify-payment',
        {
          razorpay_order_id: createdOrderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: 'sandbox_verified_signature',
          planId: 'garbhsanskar-utkarsh',
          amount: 1799,
        },
        testToken
      );
      assert.strictEqual(res.status, 200);
      const afterCount = SubscriptionsCollection.read().filter((s) => s.phone === TEST_PHONE).length;
      assert.strictEqual(afterCount, beforeCount);
    });

    await test('6. GET /status recognizes authenticated user via Bearer token without query phone', async () => {
      const res = await req('GET', '/api/v1/subscription/status', undefined, testToken);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.data.hasActiveSubscription, true);
      assert.strictEqual(res.data.data.status, 'active');
      assert.ok(res.data.data.daysRemaining > 0);
      assert.ok(res.data.data.subscribedPrograms.includes('garbh_sanskar'));
      assert.ok(res.data.data.activeSubscriptions.garbh_sanskar);
    });

    await test('7. POST /skip-trial activates trial and GET /status reflects status=trial', async () => {
      const skipRes = await req('POST', '/api/v1/subscription/skip-trial', {}, trialToken);
      assert.strictEqual(skipRes.status, 200);
      assert.strictEqual(skipRes.data.data.status, 'trial');

      const statusRes = await req('GET', '/api/v1/subscription/status', undefined, trialToken);
      assert.strictEqual(statusRes.status, 200);
      assert.strictEqual(statusRes.data.data.hasActiveSubscription, false);
      assert.strictEqual(statusRes.data.data.isTrial, true);
      assert.strictEqual(statusRes.data.data.status, 'trial');
    });

    await test('8. Expired subscription is not reported as active by GET /status', async () => {
      await SubscriptionsCollection.insert({
        userId: `usr_${EXPIRED_PHONE}`,
        phone: EXPIRED_PHONE,
        programId: 'garbh_sanskar',
        planId: 'garbhsanskar-utkarsh',
        tier: 'full',
        planName: 'Utkarsh',
        amount: 1799,
        currency: 'INR',
        durationMonths: 1,
        status: 'active',
        activatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      } as any);

      const res = await req('GET', `/api/v1/subscription/status?phone=${EXPIRED_PHONE}`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.data.hasActiveSubscription, false);
      assert.strictEqual(res.data.data.isExpired, true);
      assert.strictEqual(res.data.data.daysRemaining, 0);
      assert.strictEqual(res.data.data.status, 'expired');
    });

    await test('9. Idempotency-Key header replays cached create-order response without creating duplicate order', async () => {
      const idemKey = `idem_test_${Date.now()}`;
      const first = await req(
        'POST',
        '/api/v1/subscription/razorpay/create-order',
        { planId: 'garbhsanskar-utkarsh', tier: 'full', amount: 1799, month: 7 },
        testToken,
        { 'Idempotency-Key': idemKey }
      );
      assert.strictEqual(first.status, 200);
      assert.strictEqual(first.headers['x-idempotent-replay'], undefined);

      const second = await req(
        'POST',
        '/api/v1/subscription/razorpay/create-order',
        { planId: 'garbhsanskar-utkarsh', tier: 'full', amount: 1799, month: 7 },
        testToken,
        { 'Idempotency-Key': idemKey }
      );
      assert.strictEqual(second.status, 200);
      assert.strictEqual(second.headers['x-idempotent-replay'], 'true');
      assert.strictEqual(second.data.data.orderId, first.data.data.orderId);
    });
  } finally {
    cleanup();
    server.close();
  }

  console.log('\n========================================');
  console.log(`🏁 Subscription Tests: ${passed} Passed, ${failed} Failed`);
  console.log('========================================\n');
  if (failed > 0) process.exit(1);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  cleanup();
  process.exit(1);
});
