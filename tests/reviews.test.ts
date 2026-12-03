// Review submit: a signed-out visitor must get a 401 before any insert,
// because the reviews table refuses rows without a signed-in user (Dec 3 2026:
// three 500s on Yoga Founders Network, which shares this code).
// Run: npx tsx --test tests/reviews.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkReview, SIGN_IN_TO_REVIEW } from '../lib/reviews';

const good = { listing_id: 'abc', user_name: ' Jane D. ', rating: 5, body: ' Lovely studio, kind teachers. ' };

test('signed-out visitor gets 401 and no row', () => {
  for (const uid of [null, undefined, '']) {
    const r = checkReview(good, uid);
    assert.equal(r.ok, false);
    if (!r.ok) { assert.equal(r.status, 401); assert.equal(r.error, SIGN_IN_TO_REVIEW); }
  }
});

test('signed-in visitor gets a row with their user_id', () => {
  const r = checkReview(good, 'user-1');
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.row.user_id, 'user-1');
    assert.equal(r.row.user_name, 'Jane D.');
    assert.equal(r.row.body, 'Lovely studio, kind teachers.');
    assert.equal(r.row.is_approved, false);
  }
});

test('bad input is a 400', () => {
  assert.equal(checkReview({}, 'u').ok, false);
  const cases = [
    { ...good, rating: 0 }, { ...good, rating: 6 }, { ...good, rating: 2.5 },
    { ...good, rating: '5' }, { ...good, body: 'short' }, { ...good, user_name: '  ' },
  ];
  for (const c of cases) {
    const r = checkReview(c, 'u');
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 400);
  }
});
