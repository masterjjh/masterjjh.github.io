// 발송 규칙: 화·금 아침에 조리해 바로 발송하고, 다음 날(수·토) 도착한다.
// 주문은 조리 전날(월·목) 20시에 마감한다.
export const COOK_WEEKDAYS = [2, 5];
export const CUTOFF_HOUR = 20;

export type Slot = { key: string; cutoff: Date; cook: Date; arrive: Date };

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const pad = (n: number) => String(n).padStart(2, '0');

export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const weekday = (d: Date) => WEEK[d.getDay()];
export const shortDate = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일`;

/** 도착일 키(YYYY-MM-DD)로 일정을 되살린다. */
export function slotFromKey(key: string): Slot {
  const [y, m, d] = key.split('-').map(Number);
  const arrive = new Date(y, m - 1, d);
  const cook = addDays(arrive, -1);
  const eve = addDays(arrive, -2);
  const cutoff = new Date(eve.getFullYear(), eve.getMonth(), eve.getDate(), CUTOFF_HOUR);
  return { key, cook, arrive, cutoff };
}

/** 지금 주문할 수 있는 도착일을 가까운 순서로 돌려준다. */
export function nextSlots(now: Date, count: number): Slot[] {
  const out: Slot[] = [];
  for (let i = 0; out.length < count; i++) {
    const cook = addDays(now, i);
    if (!COOK_WEEKDAYS.includes(cook.getDay())) continue;
    const slot = slotFromKey(dateKey(addDays(cook, 1)));
    if (slot.cutoff > now) out.push(slot);
  }
  return out;
}

export const isOpen = (slot: Slot, now: Date) => slot.cutoff > now;

export function timeLeft(slot: Slot, now: Date): string {
  const min = Math.max(0, Math.ceil((slot.cutoff.getTime() - now.getTime()) / 60000));
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return min % 60 ? `${h}시간 ${min % 60}분` : `${h}시간`;
  return `${min}분`;
}
