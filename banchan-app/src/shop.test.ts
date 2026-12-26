import assert from 'node:assert/strict';
import test from 'node:test';
import { menuById } from './menu';
import { nextSlots, slotFromKey, timeLeft } from './schedule';
import { canCancel, cookingPlan, makeOrder, orderProblem, remaining, totals } from './shop';

// 2026-12-28은 월요일
const mon = (h: number, m = 0) => new Date(2026, 11, 28, h, m);

test('월요일 20시 전에는 수요일 도착을 고를 수 있다', () => {
  assert.deepEqual(nextSlots(mon(19, 59), 3).map((s) => s.key), ['2026-12-30', '2027-01-02', '2027-01-06']);
});
test('마감 시각 정각부터는 토요일 도착이 첫 순서다', () => {
  assert.equal(nextSlots(mon(20), 1)[0].key, '2027-01-02');
});
test('남은 시간 표시', () => {
  const s = slotFromKey('2026-12-30');
  assert.equal(timeLeft(s, mon(18, 30)), '1시간 30분');
  assert.equal(timeLeft(s, new Date(2026, 11, 27, 18)), '1일 2시간');
});
test('배송비는 무료배송 기준부터 0원', () => {
  assert.equal(totals({ pork: 2 }).shipping, 3500);
  assert.deepEqual(totals({ pork: 3 }), { subtotal: 35700, shipping: 0, total: 35700 });
  assert.equal(totals({}).total, 0);
});
test('최소 주문, 품절, 한도 초과, 마감을 막는다', () => {
  const now = mon(10);
  assert.match(orderProblem({ beans: 1 }, '2026-12-30', [], now)!, /10,100원/);
  assert.match(orderProblem({ spinach: 4 }, '2027-01-02', [], now)!, /품절/);
  assert.match(orderProblem({ egg: 4 }, '2026-12-30', [], now)!, /3팩/);
  assert.match(orderProblem({ pork: 2 }, '2026-12-30', [], mon(20))!, /마감/);
  assert.equal(orderProblem({ pork: 2 }, '2026-12-30', [], now), null);
});
test('주문하면 남은 수량이 줄고 취소하면 돌아온다', () => {
  const pork = menuById('pork')!;
  const o = makeOrder({ pork: 2 }, '2026-12-30', '김', '주소', mon(10));
  assert.equal(remaining(pork, '2026-12-30', []), 14);
  assert.equal(remaining(pork, '2026-12-30', [o]), 12);
  assert.equal(remaining(pork, '2027-01-02', [o]), 11);
  assert.equal(remaining(pork, '2026-12-30', [{ ...o, canceled: true }]), 14);
  assert.equal(canCancel(o, mon(19)), true);
  assert.equal(canCancel(o, mon(20)), false);
});
test('조리표는 메뉴별 팩 수와 재료 무게를 합산한다', () => {
  const o = makeOrder({ pork: 2 }, '2026-12-30', '김', '주소', mon(10));
  const p = cookingPlan('2026-12-30', [o]);
  assert.equal(p.rows.find((r) => r.menu.id === 'pork')!.count, 23);
  assert.equal(p.ingredients.find((i) => i.name === '돼지 앞다리살')!.grams, 6900);
});
