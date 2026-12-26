import { Menu, MENUS, menuById } from './menu';
import { isOpen, slotFromKey } from './schedule';

export const MIN_ORDER = 15000;
export const FREE_SHIPPING = 35000;
export const SHIPPING_FEE = 3500;

export type Cart = Record<string, number>;
export type OrderLine = { id: string; name: string; price: number; qty: number };
export type Order = {
  id: string;
  slotKey: string;
  lines: OrderLine[];
  receiver: string;
  address: string;
  subtotal: number;
  shipping: number;
  createdAt: string;
  canceled: boolean;
};

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

export const cartLines = (cart: Cart): { menu: Menu; qty: number }[] =>
  MENUS.filter((m) => cart[m.id] > 0).map((menu) => ({ menu, qty: cart[menu.id] }));

export function totals(cart: Cart) {
  const subtotal = cartLines(cart).reduce((s, l) => s + l.menu.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}

const othersBooked = (menu: Menu, slotKey: string) =>
  slotFromKey(slotKey).arrive.getDay() === 3 ? menu.booked.wed : menu.booked.sat;

const mineBooked = (menu: Menu, slotKey: string, orders: Order[]) =>
  orders
    .filter((o) => !o.canceled && o.slotKey === slotKey)
    .flatMap((o) => o.lines)
    .filter((l) => l.id === menu.id)
    .reduce((s, l) => s + l.qty, 0);

/** 그 발송일에 만들어야 하는 팩 수 */
export const bookedCount = (menu: Menu, slotKey: string, orders: Order[]) =>
  othersBooked(menu, slotKey) + mineBooked(menu, slotKey, orders);

export const remaining = (menu: Menu, slotKey: string, orders: Order[]) =>
  Math.max(0, menu.limit - bookedCount(menu, slotKey, orders));

/** 주문할 수 없는 이유. 주문할 수 있으면 null */
export function orderProblem(cart: Cart, slotKey: string, orders: Order[], now: Date): string | null {
  const lines = cartLines(cart);
  if (lines.length === 0) return '담은 반찬이 없어요';
  if (!isOpen(slotFromKey(slotKey), now)) return '주문이 마감됐어요. 받을 날을 다시 골라 주세요';
  const short = lines.find((l) => l.qty > remaining(l.menu, slotKey, orders));
  if (short) {
    const left = remaining(short.menu, slotKey, orders);
    return left === 0
      ? `${short.menu.name}은(는) 이 날 품절이에요. 빼거나 받을 날을 바꿔 주세요`
      : `${short.menu.name}은(는) 이 날 ${left}팩까지 담을 수 있어요`;
  }
  const { subtotal } = totals(cart);
  if (subtotal < MIN_ORDER) return `${won(MIN_ORDER - subtotal)}어치 더 담으면 주문할 수 있어요`;
  return null;
}

export function makeOrder(cart: Cart, slotKey: string, receiver: string, address: string, now: Date): Order {
  const { subtotal, shipping } = totals(cart);
  return {
    id: String(now.getTime()),
    slotKey,
    lines: cartLines(cart).map(({ menu, qty }) => ({ id: menu.id, name: menu.name, price: menu.price, qty })),
    receiver,
    address,
    subtotal,
    shipping,
    createdAt: now.toISOString(),
    canceled: false,
  };
}

export const canCancel = (o: Order, now: Date) => !o.canceled && isOpen(slotFromKey(o.slotKey), now);

export function cookingPlan(slotKey: string, orders: Order[]) {
  const rows = MENUS.map((menu) => ({ menu, count: bookedCount(menu, slotKey, orders) }));
  const grams = new Map<string, number>();
  for (const { menu, count } of rows)
    for (const i of menu.ingredients) grams.set(i.name, (grams.get(i.name) ?? 0) + i.grams * count);
  const ingredients = [...grams].map(([name, g]) => ({ name, grams: g })).sort((a, b) => b.grams - a.grams);
  return { rows, ingredients };
}

export const reorderCart = (o: Order): Cart =>
  Object.fromEntries(o.lines.filter((l) => menuById(l.id)).map((l) => [l.id, l.qty]));
