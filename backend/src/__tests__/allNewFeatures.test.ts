import assert from 'assert';
import http from 'http';
import app from '../app';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../shared/config/constants';
import {
  WaterLogsCollection,
  WeightLogsCollection,
  ReviewsCollection,
  NotificationReadsCollection,
  ContactInquiriesCollection,
  StoriesCollection,
  AudioTracksCollection,
  SafetyItemsCollection,
  RemediesCollection,
  BumpFramesCollection,
  GameScoresCollection,
  DailyActivitiesCollection,
  DailyCareNotesCollection,
  PreconceiveCollection,
  UserJourneysCollection,
  LiveClassesCollection,
} from '../shared/db/dbStore';

let server: http.Server;
let baseUrl = '';

const TEST_PHONE = '9888877777';
const ADMIN_TOKEN = jwt.sign(
  { id: 'test_admin_1', phone: '9366128220', role: 'super_admin' },
  JWT_SECRET,
  { expiresIn: '1h' }
);
const USER_TOKEN = jwt.sign(
  { id: 'test_user_1', phone: TEST_PHONE, role: 'user' },
  JWT_SECRET,
  { expiresIn: '1h' }
);

async function req(
  method: string,
  path: string,
  body?: any,
  token?: string
): Promise<{ status: number; data: any }> {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function cleanup() {
  WaterLogsCollection.write(WaterLogsCollection.read().filter(x => x.phone !== TEST_PHONE));
  WeightLogsCollection.write(WeightLogsCollection.read().filter(x => x.phone !== TEST_PHONE));
  GameScoresCollection.write(GameScoresCollection.read().filter(x => x.phone !== TEST_PHONE));
  NotificationReadsCollection.write(NotificationReadsCollection.read().filter(x => x.phone !== TEST_PHONE));
  PreconceiveCollection.write(PreconceiveCollection.read().filter((x: any) => x.phone !== TEST_PHONE));
  UserJourneysCollection.write(UserJourneysCollection.read().filter(x => x.phone !== TEST_PHONE));
  ReviewsCollection.write(ReviewsCollection.read().filter(x => x.phone !== TEST_PHONE));
  ContactInquiriesCollection.write(ContactInquiriesCollection.read().filter(x => x.phone !== TEST_PHONE));
  StoriesCollection.write(StoriesCollection.read().filter(x => !String(x.title).startsWith('TEST_')));
  AudioTracksCollection.write(AudioTracksCollection.read().filter(x => !String(x.title).startsWith('TEST_')));
  SafetyItemsCollection.write(SafetyItemsCollection.read().filter(x => !String(x.name).startsWith('TEST_')));
  RemediesCollection.write(RemediesCollection.read().filter(x => !String(x.title).startsWith('TEST_')));
  BumpFramesCollection.write(BumpFramesCollection.read().filter(x => !String(x.name).startsWith('TEST_')));
  DailyActivitiesCollection.write(DailyActivitiesCollection.read().filter(x => !(Number(x.month) === 9 && Number(x.day) === 30)));
  DailyCareNotesCollection.write(DailyCareNotesCollection.read().filter(x => x.programId !== 'test_course_care'));
  LiveClassesCollection.write(LiveClassesCollection.read().filter(x => !String(x.title).startsWith('TEST_')));
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  ❌ FAIL: ${name}\n     ${err?.message || err}`);
      failed++;
    }
  }

  server = app.listen(0);
  const addr = server.address() as any;
  baseUrl = `http://127.0.0.1:${addr.port}`;

  console.log('\n🧪 Starting Comprehensive Integration Tests for All New Features...\n');

  try {
    await test('1. Water Intake POST & GET persists intake, target, history & streak', async () => {
      const save = await req('POST', '/api/v1/mom/water', {
        phone: TEST_PHONE,
        intakeMl: 2500,
        targetMl: 2500,
        history: ['09:00 AM: +500ml', '01:00 PM: +2000ml'],
      }, USER_TOKEN);
      assert.strictEqual(save.status, 200);
      assert.strictEqual(save.data.data.intakeMl, 2500);

      const getRes = await req('GET', `/api/v1/mom/water?phone=${TEST_PHONE}`, undefined, USER_TOKEN);
      assert.strictEqual(getRes.status, 200);
      assert.strictEqual(getRes.data.data.today.intakeMl, 2500);
      assert(getRes.data.data.streak >= 1);
    });

    await test('2. Weight Tracker POST & GET saves gestational weight and diffKg', async () => {
      const save = await req('POST', '/api/v1/mom/weight', {
        phone: TEST_PHONE,
        weightKg: 63.5,
        week: 22,
        prePregnancyWeight: 58,
      }, USER_TOKEN);
      assert.strictEqual(save.status, 201);
      assert.strictEqual(save.data.data.diffKg, 5.5);

      const getRes = await req('GET', `/api/v1/mom/weight?phone=${TEST_PHONE}`, undefined, USER_TOKEN);
      assert.strictEqual(getRes.status, 200);
      assert.strictEqual(getRes.data.data[0].weightKg, 63.5);
    });

    await test('3. Fertility Profile POST & GET persists lmpDate and cycleLength', async () => {
      const save = await req('POST', '/api/v1/mom/fertility', {
        phone: TEST_PHONE,
        lmpDate: '2026-11-05T00:00:00.000Z',
        cycleLength: 30,
      }, USER_TOKEN);
      assert.strictEqual(save.status, 200);

      const getRes = await req('GET', `/api/v1/mom/fertility?phone=${TEST_PHONE}`, undefined, USER_TOKEN);
      assert.strictEqual(getRes.status, 200);
      assert.strictEqual(getRes.data.data.cycleLength, 30);
      assert.strictEqual(getRes.data.data.lmpDate, '2026-11-05T00:00:00.000Z');
    });

    await test('4. Pregnancy Games Score POST & GET persists totalPoints', async () => {
      const save = await req('POST', '/api/v1/mom/games/score', {
        phone: TEST_PHONE,
        totalPoints: 260,
        lastMode: 'cravings',
      }, USER_TOKEN);
      assert.strictEqual(save.status, 200);

      const getRes = await req('GET', `/api/v1/mom/games/score?phone=${TEST_PHONE}`, undefined, USER_TOKEN);
      assert.strictEqual(getRes.status, 200);
      assert.strictEqual(getRes.data.data.totalPoints, 260);
    });

    await test('5. Reviews GET, POST & Admin DELETE works end-to-end', async () => {
      const list1 = await req('GET', '/api/v1/reviews');
      assert.strictEqual(list1.status, 200);
      assert(list1.data.data.length >= 3);

      const created = await req('POST', '/api/v1/reviews', {
        phone: TEST_PHONE,
        name: 'Test Mom',
        month: '5th Month',
        rating: 5,
        text: 'Wonderful Vedic guidance!',
      }, USER_TOKEN);
      assert.strictEqual(created.status, 201);
      const revId = created.data.data.id;

      const del = await req('DELETE', `/api/v1/reviews/${revId}`, undefined, ADMIN_TOKEN);
      assert.strictEqual(del.status, 200);
    });

    await test('6. Notifications Inbox GET, mark single read, and mark all read', async () => {
      const list = await req('GET', `/api/v1/notifications?phone=${TEST_PHONE}`, undefined, USER_TOKEN);
      assert.strictEqual(list.status, 200);
      assert(list.data.data.length >= 1);
      const firstId = list.data.data[0].id;

      const markOne = await req('PUT', `/api/v1/notifications/${firstId}/read`, { phone: TEST_PHONE }, USER_TOKEN);
      assert.strictEqual(markOne.status, 200);

      const markAll = await req('PUT', '/api/v1/notifications/read-all', { phone: TEST_PHONE }, USER_TOKEN);
      assert.strictEqual(markAll.status, 200);

      const after = await req('GET', `/api/v1/notifications?phone=${TEST_PHONE}`, undefined, USER_TOKEN);
      assert(after.data.data.every((n: any) => n.read === true));
    });

    await test('7. Contact Callback Inquiry POST, Admin GET & status update', async () => {
      const created = await req('POST', '/api/v1/contact', {
        phone: TEST_PHONE,
        name: 'Test Mom',
        message: 'Please call me back at 5 PM',
      }, USER_TOKEN);
      assert.strictEqual(created.status, 201);
      const inqId = created.data.data.id;

      const list = await req('GET', '/api/v1/contact', undefined, ADMIN_TOKEN);
      assert.strictEqual(list.status, 200);
      assert(list.data.data.some((i: any) => i.id === inqId));

      const upd = await req('PUT', `/api/v1/contact/${inqId}/status`, { status: 'contacted' }, ADMIN_TOKEN);
      assert.strictEqual(upd.status, 200);
      assert.strictEqual(upd.data.data.status, 'contacted');
    });

    await test('8. Content CMS (Stories, Audios, Safety, Remedies, Bump Frames) full CRUD', async () => {
      const types = [
        { ep: 'stories', body: { title: 'TEST_Story', category: 'krishna', shortDesc: 'Desc' } },
        { ep: 'audios', body: { title: 'TEST_Audio', category: 'raagas', audioUrl: 'https://example.com/a.mp3' } },
        { ep: 'safety', body: { name: 'TEST_Food', category: 'food', status: 'safe', explanation: 'Safe' } },
        { ep: 'remedies', body: { title: 'TEST_Remedy', category: 'nausea', symptom: 'Nausea', ingredients: ['Lemon'] } },
        { ep: 'bump-frames', body: { name: 'TEST_Frame', week: 16, emoji: '🥑', sizeLabel: 'Avocado' } },
      ];

      for (const item of types) {
        const g = await req('GET', `/api/v1/content/${item.ep}`);
        assert.strictEqual(g.status, 200, `${item.ep} GET failed`);
        assert(g.data.data.length >= 1, `${item.ep} should seed defaults`);

        const c = await req('POST', `/api/v1/content/${item.ep}`, item.body, ADMIN_TOKEN);
        assert.strictEqual(c.status, 201, `${item.ep} POST failed`);
        const id = c.data.data.id;

        const u = await req('PUT', `/api/v1/content/${item.ep}/${id}`, { ...item.body, updated: true }, ADMIN_TOKEN);
        assert.strictEqual(u.status, 200, `${item.ep} PUT failed`);

        const d = await req('DELETE', `/api/v1/content/${item.ep}/${id}`, undefined, ADMIN_TOKEN);
        assert.strictEqual(d.status, 200, `${item.ep} DELETE failed`);
      }
    });

    await test('9. ASTROBABY50 coupon validates 50% discount', async () => {
      const res = await req('POST', '/api/v1/krishna/coupon/check', {
        code: 'ASTROBABY50',
        planPrice: 4000,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.discountAmount, 2000);
      assert.strictEqual(res.data.finalPrice, 2000);
    });

    await test('10. Daily Activities customActivities & Care Notes per Course/Schedule', async () => {
      const actSave = await req('POST', '/api/v1/admin/activities/daily', {
        month: 9,
        day: 30,
        yogaPose: 'Custom Yoga',
        customActivities: [{ id: 'act_custom_99', title: 'Evening Pranayama', type: 'Yoga', duration: '10 mins' }],
      }, ADMIN_TOKEN);
      assert.strictEqual(actSave.status, 200);

      const actGet = await req('GET', '/api/v1/activities/daily?month=9&day=30');
      assert.strictEqual(actGet.status, 200);
      assert(actGet.data.data.activities.some((a: any) => a.id === 'act_custom_99'));

      const careSave = await req('POST', '/api/v1/admin/care-notes', {
        programId: 'test_course_care',
        month: 4,
        day: 1,
        status: 'scheduled',
        scheduledDate: '2026-12-01',
        affirmation: 'I am calm',
        superfoodTip: 'Soaked almonds',
        warningSigns: 'Call doctor if severe pain',
        dos: 'Rest well',
        donts: 'No heavy lifting',
      }, ADMIN_TOKEN);
      assert.strictEqual(careSave.status, 200);

      const careGet = await req('GET', '/api/v1/admin/care-notes?month=4&day=1&programId=test_course_care', undefined, ADMIN_TOKEN);
      assert.strictEqual(careGet.status, 200);
      assert.strictEqual(careGet.data.data.programId, 'test_course_care');
      assert.strictEqual(careGet.data.data.status, 'scheduled');
      assert.strictEqual(careGet.data.data.affirmation, 'I am calm');
      assert.strictEqual(careGet.data.data.superfoodTip, 'Soaked almonds');
    });

    await test('11. Course-specific Live Zoom Class scheduling & filtering', async () => {
      const cls = await req('POST', '/api/v1/admin/classes', {
        programId: 'beej_sanskar',
        title: 'TEST_Beej_Live_Class',
        meetingUrl: 'https://zoom.us/j/123456',
        durationMinutes: 45,
      }, ADMIN_TOKEN);
      assert.strictEqual(cls.status, 201);

      const sessions = await req('GET', '/api/v1/krishna/live/sessions?programId=beej_sanskar', undefined, USER_TOKEN);
      assert.strictEqual(sessions.status, 200);
      assert(sessions.data.upcoming.some((u: any) => u.title === 'TEST_Beej_Live_Class'));
    });

    await test('12. Returning user login restores full profile (dob, avatar, selected_module)', async () => {
      await UserJourneysCollection.upsert({ phone: TEST_PHONE }, {
        phone: TEST_PHONE,
        name: 'Priya Test',
        dob: '1995-05-14',
        avatar: 'https://example.com/avatar.jpg',
        selected_module: 'beej_sanskar',
        stage: 'planning',
        is_deleted: false,
      } as any);

      const otpRes = await req('POST', '/api/v1/auth/send-otp', { phone: TEST_PHONE });
      const devOtp = otpRes.data.devOtp;
      assert(devOtp, 'devOtp should be returned in test/dev mode');

      const verify = await req('POST', '/api/v1/auth/verify-otp', { phone: TEST_PHONE, otp: devOtp });
      assert.strictEqual(verify.status, 200);
      assert.strictEqual(verify.data.data.isNewUser, false);
      assert.strictEqual(verify.data.data.user.avatar, 'https://example.com/avatar.jpg');
      assert.strictEqual(verify.data.data.user.selected_module, 'beej_sanskar');
      assert.strictEqual(verify.data.data.user.hasProfile, true);
    });
  } finally {
    cleanup();
    server.close();
  }

  console.log(`\n========================================`);
  console.log(`🏁 New Features Integration Tests: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) process.exit(1);
  process.exit(0);
}

runTests();
