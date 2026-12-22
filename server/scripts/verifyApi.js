/**
 * Comprehensive API Verification Script for Smart Study Planner
 * Tests all 13+ required backend scenarios against a live running API + MongoDB.
 *
 * Usage:
 *   API_URL=http://localhost:5000 JWT_SECRET=... node server/scripts/verifyApi.js
 */
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const BASE_URL = (process.env.API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const JWT_SECRET = process.env.JWT_SECRET || '';

function pad(n) {
  return String(n).padStart(2, '0');
}

function getLocalDateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function api(path, { method = 'GET', token, body, origin } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origin) headers.Origin = origin;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, json, text };
}

async function run() {
  const uniqueSuffix = Date.now();
  const emailA = `qa.alice.${uniqueSuffix}@example.com`;
  const emailB = `qa.bob.${uniqueSuffix}@example.com`;
  const todayKey = getLocalDateKey();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  let passed = 0;
  async function test(name, fn) {
    await fn();
    passed += 1;
    console.log(`PASS [${passed}] ${name}`);
  }

  let tokenA = '';
  let tokenB = '';
  let userAId = '';
  let sessionId = '';

  await test('Health check returns 200 ok', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'ok');
  });

  await test('1. User registration succeeds (201) without exposing password', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Student',
        email: emailA,
        password: 'Password123!',
        confirmPassword: 'Password123!',
      },
    });
    assert.equal(res.status, 201, res.text);
    assert.equal(res.json.user.email, emailA);
    assert.equal(res.json.user.password, undefined);
    assert.ok(typeof res.json.token === 'string' && res.json.token.length > 20);
    tokenA = res.json.token;
    userAId = res.json.user.id;
  });

  await test('2. Duplicate email registration rejected (409)', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Clone',
        email: emailA.toUpperCase(),
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 409, res.text);
  });

  await test('Registration rejects mismatched confirmPassword and weak password (400)', async () => {
    const r1 = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Bad', email: `bad1.${uniqueSuffix}@example.com`, password: '123' },
    });
    assert.equal(r1.status, 400);
    const r2 = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Bad Two',
        email: `bad2.${uniqueSuffix}@example.com`,
        password: 'Password123',
        confirmPassword: 'DifferentPassword',
      },
    });
    assert.equal(r2.status, 400);
  });

  await test('3. Successful login returns JWT and omits password (200)', async () => {
    const res = await api('/api/auth/login', {
      method: 'POST',
      body: { email: emailA, password: 'Password123!' },
    });
    assert.equal(res.status, 200, res.text);
    assert.equal(res.json.user.password, undefined);
    assert.ok(res.json.token);
    tokenA = res.json.token;
  });

  await test('4. Invalid login returns 401', async () => {
    const r1 = await api('/api/auth/login', {
      method: 'POST',
      body: { email: emailA, password: 'WrongPassword' },
    });
    assert.equal(r1.status, 401);
    const r2 = await api('/api/auth/login', {
      method: 'POST',
      body: { email: `nobody.${uniqueSuffix}@example.com`, password: 'WrongPassword' },
    });
    assert.equal(r2.status, 401);
  });

  await test('GET /api/auth/me returns authenticated user without password', async () => {
    const res = await api('/api/auth/me', { token: tokenA });
    assert.equal(res.status, 200);
    assert.equal(res.json.user.email, emailA);
    assert.equal(res.json.user.password, undefined);
  });

  await test('Zero-session /today summary returns 0% safely without NaN', async () => {
    const res = await api(`/api/sessions/today?date=${todayKey}`, { token: tokenA });
    assert.equal(res.status, 200);
    assert.equal(res.json.summary.totalSessions, 0);
    assert.equal(res.json.summary.completionPercentage, 0);
  });

  await test('5. Create study session succeeds (201) with exact dateKey (no UTC drift)', async () => {
    const res = await api('/api/sessions', {
      method: 'POST',
      token: tokenA,
      body: {
        subject: 'Operating Systems',
        topic: 'Deadlock Detection & Bankers Algorithm',
        studyDate: todayKey,
        duration: 90,
        reminderTime: '19:30',
        status: 'Pending',
      },
    });
    assert.equal(res.status, 201, res.text);
    assert.equal(res.json.session.dateKey, todayKey);
    assert.equal(res.json.session.duration, 90);
    assert.equal(res.json.session.user, userAId);
    sessionId = res.json.session.id;
  });

  await test('Create study session rejects invalid duration, date, and time (400)', async () => {
    const badDuration = await api('/api/sessions', {
      method: 'POST',
      token: tokenA,
      body: { subject: 'Math', topic: 'Algebra', studyDate: todayKey, duration: 0, reminderTime: '10:00' },
    });
    assert.equal(badDuration.status, 400);

    const badDate = await api('/api/sessions', {
      method: 'POST',
      token: tokenA,
      body: { subject: 'Math', topic: 'Algebra', studyDate: '2026-02-30', duration: 30, reminderTime: '10:00' },
    });
    assert.equal(badDate.status, 400);

    const badTime = await api('/api/sessions', {
      method: 'POST',
      token: tokenA,
      body: { subject: 'Math', topic: 'Algebra', studyDate: todayKey, duration: 30, reminderTime: '25:99' },
    });
    assert.equal(badTime.status, 400);
  });

  await test('6. Retrieve all sessions for User A (200)', async () => {
    // Also create a session on yesterday so /today can be proven distinct.
    const yRes = await api('/api/sessions', {
      method: 'POST',
      token: tokenA,
      body: {
        subject: 'DBMS',
        topic: 'ER Diagrams Review',
        studyDate: yesterdayKey,
        duration: 45,
        reminderTime: '10:00',
        status: 'Pending',
      },
    });
    assert.equal(yRes.status, 201);

    const res = await api('/api/sessions', { token: tokenA });
    assert.equal(res.status, 200);
    assert.equal(res.json.count, 2);
  });

  await test("7. Retrieve today's sessions excludes yesterday and returns accurate summary", async () => {
    const res = await api(`/api/sessions/today?date=${todayKey}`, { token: tokenA });
    assert.equal(res.status, 200);
    assert.equal(res.json.count, 1);
    assert.equal(res.json.sessions[0].id, sessionId);
    assert.equal(res.json.summary.totalSessions, 1);
    assert.equal(res.json.summary.pendingSessions, 1);
    assert.equal(res.json.summary.completedSessions, 0);
  });

  await test('GET /api/sessions/:id returns single session (200) and rejects bad ID (400)', async () => {
    const ok = await api(`/api/sessions/${sessionId}`, { token: tokenA });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.session.id, sessionId);

    const bad = await api('/api/sessions/not-a-valid-id', { token: tokenA });
    assert.equal(bad.status, 400);
  });

  await test('8. Update session via PUT updates fields cleanly (200)', async () => {
    const res = await api(`/api/sessions/${sessionId}`, {
      method: 'PUT',
      token: tokenA,
      body: {
        subject: 'Operating Systems',
        topic: 'Deadlock Recovery & Memory Paging',
        studyDate: todayKey,
        duration: 60,
        reminderTime: '20:15',
        status: 'Pending',
      },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.session.duration, 60);
    assert.equal(res.json.session.reminderTime, '20:15');
    assert.equal(res.json.session.topic, 'Deadlock Recovery & Memory Paging');
  });

  await test('9. Mark session Completed via PATCH /status updates summary to 100%', async () => {
    const res = await api(`/api/sessions/${sessionId}/status`, {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'Completed' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.session.status, 'Completed');

    const today = await api(`/api/sessions/today?date=${todayKey}`, { token: tokenA });
    assert.equal(today.json.summary.completedSessions, 1);
    assert.equal(today.json.summary.totalCompletedMinutes, 60);
    assert.equal(today.json.summary.completionPercentage, 100);
  });

  await test('10. Change session back to Pending via PATCH /status resets summary to 0%', async () => {
    const res = await api(`/api/sessions/${sessionId}/status`, {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'Pending' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.session.status, 'Pending');

    const today = await api(`/api/sessions/today?date=${todayKey}`, { token: tokenA });
    assert.equal(today.json.summary.pendingSessions, 1);
    assert.equal(today.json.summary.totalCompletedMinutes, 0);
    assert.equal(today.json.summary.completionPercentage, 0);
  });

  await test('12. Unauthorized access (missing / invalid / expired token) returns 401', async () => {
    const noToken = await api('/api/sessions');
    assert.equal(noToken.status, 401);

    const badToken = await api('/api/sessions', { token: 'invalid.jwt.token' });
    assert.equal(badToken.status, 401);

    if (JWT_SECRET) {
      const expiredToken = jwt.sign({ id: userAId }, JWT_SECRET, { expiresIn: -10 });
      const expRes = await api('/api/sessions', { token: expiredToken });
      assert.equal(expRes.status, 401);
      assert.equal(expRes.json.code, 'TOKEN_EXPIRED');
    }
  });

  await test("13. Cross-user isolation: User B cannot read, update, toggle, or delete User A's session", async () => {
    const regB = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Bob Student', email: emailB, password: 'OtherPassword123!' },
    });
    assert.equal(regB.status, 201);
    tokenB = regB.json.token;

    const listB = await api('/api/sessions', { token: tokenB });
    assert.equal(listB.status, 200);
    assert.equal(listB.json.count, 0);

    const getRes = await api(`/api/sessions/${sessionId}`, { token: tokenB });
    assert.equal(getRes.status, 404);

    const putRes = await api(`/api/sessions/${sessionId}`, {
      method: 'PUT',
      token: tokenB,
      body: {
        subject: 'Hacked',
        topic: 'Hacked',
        studyDate: todayKey,
        duration: 10,
        reminderTime: '08:00',
        status: 'Completed',
      },
    });
    assert.equal(putRes.status, 404);

    const patchRes = await api(`/api/sessions/${sessionId}/status`, {
      method: 'PATCH',
      token: tokenB,
      body: { status: 'Completed' },
    });
    assert.equal(patchRes.status, 404);

    const delRes = await api(`/api/sessions/${sessionId}`, {
      method: 'DELETE',
      token: tokenB,
    });
    assert.equal(delRes.status, 404);
  });

  await test('11. Delete session by owner succeeds (200) and subsequent GET returns 404', async () => {
    const del = await api(`/api/sessions/${sessionId}`, { method: 'DELETE', token: tokenA });
    assert.equal(del.status, 200);
    assert.equal(del.json.deletedId, sessionId);

    const verify = await api(`/api/sessions/${sessionId}`, { token: tokenA });
    assert.equal(verify.status, 404);
  });

  console.log(`\nALL ${passed} API VERIFICATION CHECKS PASSED!`);
}

run().catch((err) => {
  console.error('API VERIFICATION FAILED:', err);
  process.exit(1);
});
