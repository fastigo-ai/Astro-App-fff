import assert from 'assert';
import { momService } from '../modules/mom/mom.service';

async function runTests() {
  console.log('🧪 Starting Fertility Tracker (5-Phase + Daily Log) Tests...\n');
  const testPhone = '9898981234';

  // 1. Save LMP 14 days ago with 28-day cycle (should land on Day 15 -> OVULATION_PHASE)
  const lmp14DaysAgo = new Date(Date.now() - 14 * 86400000).toISOString();
  const savedProfile = await momService.saveFertilityProfile({
    phone: testPhone,
    lmpDate: lmp14DaysAgo,
    cycleLength: 28,
    periodLength: 5,
  });
  assert.strictEqual(savedProfile.cycleLength, 28);
  assert.strictEqual(savedProfile.periodLength, 5);
  console.log('  ✅ PASS: saveFertilityProfile persists lmpDate, cycleLength, and periodLength');

  // 2. Fetch fertility profile & verify 5-phase engine
  const profile = await momService.getFertilityProfile(testPhone);
  assert.strictEqual(profile.cycleDay, 15);
  assert.strictEqual(profile.currentPhase, 'OVULATION_PHASE');
  assert.strictEqual(profile.nextPhase, 'LUTEAL_PHASE');
  assert.strictEqual(profile.isOvulating, true);
  assert.strictEqual(profile.phases.length, 5);
  assert.ok(profile.fertilityScore >= 80, `Expected high fertilityScore, got ${profile.fertilityScore}`);
  console.log(`  ✅ PASS: getFertilityProfile computes Day ${profile.cycleDay}, Phase=${profile.currentPhase}, Score=${profile.fertilityScore}%, isOvulating=${profile.isOvulating}`);

  // 3. Save daily log with peak OPK + egg-white cervical mucus -> boosts fertilityScore
  const todayKey = new Date().toISOString().slice(0, 10);
  const logRes = await momService.saveFertilityDailyLog({
    phone: testPhone,
    date: todayKey,
    flow: 'none',
    opkResult: 'peak',
    cervicalMucus: 'eggwhite',
    bbtTemp: '98.1',
    intimacy: true,
    symptoms: ['energy', 'calm'],
  });
  assert.strictEqual(logRes.log.opkResult, 'peak');
  assert.strictEqual(logRes.log.cervicalMucus, 'eggwhite');
  assert.strictEqual(logRes.log.intimacy, true);
  console.log('  ✅ PASS: saveFertilityDailyLog saves OPK, cervical mucus, BBT, intimacy & symptoms');

  // 4. Re-fetch profile and verify boosted score & persisted dailyLogs
  const updatedProfile = await momService.getFertilityProfile(testPhone);
  assert.ok(updatedProfile.dailyLogs[todayKey], 'Expected dailyLog for today');
  assert.ok(updatedProfile.fertilityScore >= 96, `Expected boosted score >= 96, got ${updatedProfile.fertilityScore}`);
  console.log(`  ✅ PASS: Boosted Fertility Score with Peak OPK + Egg-White mucus = ${updatedProfile.fertilityScore}%`);

  // 5. Test Menstrual Phase (LMP today -> Day 1 -> MENSTRUAL_PHASE)
  await momService.saveFertilityProfile({
    phone: testPhone,
    lmpDate: new Date().toISOString(),
    cycleLength: 30,
    periodLength: 5,
  });
  const menstrualProfile = await momService.getFertilityProfile(testPhone);
  assert.strictEqual(menstrualProfile.cycleDay, 1);
  assert.strictEqual(menstrualProfile.currentPhase, 'MENSTRUAL_PHASE');
  assert.strictEqual(menstrualProfile.nextPhase, 'FOLLICULAR_PHASE');
  assert.strictEqual(menstrualProfile.isOvulating, false);
  console.log(`  ✅ PASS: Menstrual Phase verified (Day ${menstrualProfile.cycleDay}, Phase=${menstrualProfile.currentPhase}, Next=${menstrualProfile.nextPhase})`);

  // 6. Test Late Luteal Phase (LMP 26 days ago on 28-day cycle -> Day 27 -> LATE_LUTEAL_PHASE)
  const lmp26DaysAgo = new Date(Date.now() - 26 * 86400000).toISOString();
  await momService.saveFertilityProfile({
    phone: testPhone,
    lmpDate: lmp26DaysAgo,
    cycleLength: 28,
    periodLength: 5,
  });
  const lateLutealProfile = await momService.getFertilityProfile(testPhone);
  assert.strictEqual(lateLutealProfile.cycleDay, 27);
  assert.strictEqual(lateLutealProfile.currentPhase, 'LATE_LUTEAL_PHASE');
  assert.strictEqual(lateLutealProfile.nextPhase, 'MENSTRUAL_PHASE');
  console.log(`  ✅ PASS: Late Luteal Phase verified (Day ${lateLutealProfile.cycleDay}, Phase=${lateLutealProfile.currentPhase}, Next=${lateLutealProfile.nextPhase})`);

  console.log('\n========================================');
  console.log('🏁 Fertility Tracker Tests Completed: 6 Passed, 0 Failed');
  console.log('========================================\n');
}

runTests().catch((err) => {
  console.error('❌ Fertility Tracker test failed:', err);
  process.exit(1);
});
