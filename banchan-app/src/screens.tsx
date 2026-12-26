import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Dish } from './Dish';
import { CATEGORIES, Category, menuById, MENUS, PICKS } from './menu';
import { shortDate, slotFromKey, weekday } from './schedule';
import { canCancel, cartLines, cookingPlan, FREE_SHIPPING, makeOrder, Order, orderProblem, remaining, reorderCart, totals, won } from './shop';
import { useStore } from './store';
import { C } from './theme';
import { Button, DayPicker, H, MenuCard, Stepper, StockNote, T } from './ui';

export type Go = {
  detail: (id: string) => void;
  tab: (t: 'home' | 'menu' | 'cart' | 'orders') => void;
  category: (c: Category) => void;
  admin: () => void;
};

export function Home({ go }: { go: Go }) {
  const { slot, cart, orders, update } = useStore();
  const picks = PICKS.map((id) => menuById(id)!);
  const available = picks.filter((m) => remaining(m, slot.key, orders) > (cart[m.id] ?? 0));
  const last = orders.find((o) => !o.canceled);
  const addAll = () => {
    const next = { ...cart };
    for (const m of available) next[m.id] = (next[m.id] ?? 0) + 1;
    update({ cart: next });
    go.tab('cart');
  };
  return (
    <View>
      <View style={s.hero}>
        <Pressable accessibilityRole="button" accessibilityLabel="반찬 검색" onPress={() => go.tab('menu')} style={s.search}>
          <T style={{ color: C.soft }}>먹고 싶은 반찬 찾기</T>
        </Pressable>
        <H style={s.title}>{`${weekday(slot.arrive)}요일 저녁은\n차려져 있어요`}</H>
        <DayPicker />
      </View>
      <View style={s.heroTray}>
        <View style={s.tray}>
          <View style={s.trayCol}>
            <TrayCell id={picks[0].id} flex={1.45} onPress={go.detail} />
            <TrayCell id={picks[2].id} flex={1} onPress={go.detail} />
          </View>
          <View style={s.trayCol}>
            <TrayCell id={picks[3].id} flex={1} onPress={go.detail} />
            <TrayCell id={picks[1].id} flex={1.45} onPress={go.detail} />
          </View>
        </View>
      </View>
      <View style={s.section}>
        <H>이번 주 4찬</H>
        <T>{picks.map((m) => m.name).join(', ')}</T>
        <Button
          label={available.length ? `${available.length}가지 담기 ${won(available.reduce((n, m) => n + m.price, 0))}` : '이 날은 모두 품절이에요'}
          disabled={!available.length}
          onPress={addAll}
        />
      </View>
      {last && (
        <View style={s.section}>
          <H>지난번처럼 주문하기</H>
          <T>{last.lines.map((l) => `${l.name} ${l.qty}`).join(', ')}</T>
          <Button quiet label="다시 담기" onPress={() => { update({ cart: reorderCart(last) }); go.tab('cart'); }} />
        </View>
      )}
      <View style={s.section}>
        <H>종류별로 고르기</H>
        <View style={s.cats}>
          {CATEGORIES.map((c) => (
            <Pressable key={c} accessibilityRole="button" onPress={() => go.category(c)} style={s.cat}>
              <View style={s.catArt}><Dish id={MENUS.find((m) => m.category === c)!.id} /></View>
              <T style={s.catText}>{c}</T>
            </Pressable>
          ))}
        </View>
      </View>
      <T style={s.sample}>시제품이에요. 메뉴, 가격, 원산지, 남은 수량은 예시이고 실제로 결제되거나 배송되지 않아요.</T>
    </View>
  );
}

function TrayCell({ id, flex, onPress }: { id: string; flex: number; onPress: (id: string) => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${menuById(id)!.name} 자세히 보기`} onPress={() => onPress(id)} style={[s.trayCell, { flex }]}>
      <Dish id={id} />
    </Pressable>
  );
}

export function MenuList({ go, category, setCategory }: { go: Go; category: Category | null; setCategory: (c: Category | null) => void }) {
  const [q, setQ] = useState('');
  const word = q.trim().replace(/\s/g, '');
  const list = MENUS.filter((m) => (!category || m.category === category) && (!word || (m.name + m.category + m.ingredients.map((i) => i.name).join('')).replace(/\s/g, '').includes(word)));
  return (
    <View>
      <View style={s.hero}>
        <TextInput value={q} onChangeText={setQ} placeholder="반찬이나 재료 이름" placeholderTextColor={C.soft} accessibilityLabel="반찬 검색" style={[s.search, s.input]} returnKeyType="search" />
        <DayPicker />
      </View>
      <View style={s.chips}>
        {([null, ...CATEGORIES] as (Category | null)[]).map((c) => (
          <Pressable key={c ?? '전체'} accessibilityRole="button" accessibilityState={{ selected: c === category }} onPress={() => setCategory(c)} style={[s.chip, c === category && s.chipOn]}>
            <T style={[s.chipText, c === category && { color: C.white }]}>{c ?? '전체'}</T>
          </Pressable>
        ))}
      </View>
      <View style={s.grid}>
        {list.map((m) => <MenuCard key={m.id} menu={m} onOpen={() => go.detail(m.id)} />)}
      </View>
      {!list.length && (
        <View style={s.section}>
          <T>{`'${q}'에 맞는 반찬이 없어요. 재료 이름으로 찾아보세요.`}</T>
          <Button quiet label="전체 반찬 보기" onPress={() => { setQ(''); setCategory(null); }} />
        </View>
      )}
    </View>
  );
}

export function Detail({ id }: { id: string }) {
  const m = menuById(id)!;
  const { slot } = useStore();
  const rows: [string, string][] = [
    ['보관', `냉장 0~10℃, 받은 날부터 ${m.keepDays}일 안에 드세요`],
    ['데우기', m.heat],
    ['알레르기', m.allergens.join(', ')],
    ['원산지', m.origin],
    ['중량', m.weight],
  ];
  return (
    <View>
      <View style={s.photo}><Dish id={id} /></View>
      <View style={s.section}>
        <H style={{ fontSize: 26, lineHeight: 36 }}>{m.name}</H>
        <View style={s.between}>
          <T style={s.big}>{won(m.price)}</T>
          <StockNote menu={m} />
        </View>
        <T style={s.arrive}>{`${shortDate(slot.arrive)} ${weekday(slot.arrive)}요일에 받아요`}</T>
        <View>{m.summary.map((x) => <T key={x} style={{ lineHeight: 28 }}>{x}</T>)}</View>
      </View>
      <View style={s.rows}>
        {rows.map(([k, v]) => (
          <View key={k} style={s.row}>
            <T style={s.key}>{k}</T>
            <T style={{ flex: 1 }}>{v}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

export function CartScreen({ go }: { go: Go }) {
  const { cart, slot, orders, now, receiver, address, update } = useStore();
  const [tried, setTried] = useState(false);
  const lines = cartLines(cart);
  const { subtotal, shipping, total } = totals(cart);
  const problem = orderProblem(cart, slot.key, orders, now);
  const missing = !receiver.trim() ? '받는 분 이름을 적어 주세요' : !address.trim() ? '배송 주소를 적어 주세요' : null;

  if (!lines.length)
    return (
      <View style={[s.section, { paddingTop: 40 }]}>
        <View style={[s.tray, { height: 200 }]}>
          <View style={s.trayCol}><View style={s.emptyCell} /><View style={s.emptyCell} /></View>
          <View style={s.trayCol}><View style={s.emptyCell} /></View>
        </View>
        <H>반찬통이 비어 있어요</H>
        <T>먹고 싶은 반찬을 담으면 한 통에 모아 보여 드려요.</T>
        <Button label="반찬 고르기" onPress={() => go.tab('menu')} />
      </View>
    );

  const submit = () => {
    setTried(true);
    if (problem || missing) return;
    const o = makeOrder(cart, slot.key, receiver.trim(), address.trim(), new Date());
    update({ cart: {}, orders: [o, ...orders] });
    go.tab('orders');
  };

  return (
    <View>
      <View style={s.hero}>
        <H style={s.title2}>언제 받을까요?</H>
        <DayPicker />
      </View>
      <View style={s.lines}>
        {lines.map(({ menu, qty }) => {
          const left = remaining(menu, slot.key, orders);
          return (
            <View key={menu.id} style={s.line}>
              <Pressable accessibilityRole="button" accessibilityLabel={`${menu.name} 자세히 보기`} onPress={() => go.detail(menu.id)} style={s.thumb}><Dish id={menu.id} /></Pressable>
              <View style={{ flex: 1 }}>
                <T style={{ fontWeight: '700' }}>{menu.name}</T>
                <T>{won(menu.price * qty)}</T>
                {qty > left && <T style={s.warn}>{left ? `이 날은 ${left}팩까지 돼요` : '이 날은 품절이에요'}</T>}
              </View>
              <View style={{ width: 118 }}><Stepper menu={menu} /></View>
            </View>
          );
        })}
      </View>
      <View style={s.section}>
        <H>어디로 보낼까요?</H>
        <TextInput value={receiver} onChangeText={(v) => update({ receiver: v })} placeholder="받는 분" placeholderTextColor={C.soft} accessibilityLabel="받는 분" style={s.field} autoComplete="name" />
        <TextInput value={address} onChangeText={(v) => update({ address: v })} placeholder="주소와 상세 주소" placeholderTextColor={C.soft} accessibilityLabel="배송 주소" style={s.field} autoComplete="street-address" />
      </View>
      <View style={s.section}>
        <View style={s.between}><T>반찬</T><T>{won(subtotal)}</T></View>
        <View style={s.between}><T>냉장 배송비</T><T>{shipping ? won(shipping) : '무료'}</T></View>
        {shipping > 0 && <T style={s.hint}>{`${won(FREE_SHIPPING - subtotal)}어치 더 담으면 배송비가 무료예요`}</T>}
        <View style={s.between}><T style={s.big}>모두</T><T style={s.big}>{won(total)}</T></View>
        {(problem || (tried && missing)) && <T style={s.warn} accessibilityLiveRegion="polite">{problem ?? missing}</T>}
        <Button label={`${won(total)} 주문하기`} disabled={!!problem} onPress={submit} />
        <T style={s.hint}>시제품이라 결제 없이 주문이 완료돼요. 적은 주소는 이 기기에만 저장돼요.</T>
      </View>
    </View>
  );
}

export function Orders({ go }: { go: Go }) {
  const { orders } = useStore();
  return (
    <View>
      <View style={s.section}>
        <H>내 주문</H>
        {!orders.length && (
          <>
            <T>아직 주문이 없어요. 주문하면 받는 날과 취소할 수 있는 시간을 여기서 볼 수 있어요.</T>
            <Button label="반찬 고르기" onPress={() => go.tab('menu')} />
          </>
        )}
      </View>
      {orders.map((o) => <OrderCard key={o.id} order={o} />)}
      <View style={[s.section, { marginTop: 24 }]}>
        <H>가게 주인용</H>
        <T>들어온 주문을 모아 메뉴별로 몇 팩을 만들지, 재료가 얼마나 필요한지 보여 줘요.</T>
        <Button quiet label="조리표 보기" onPress={go.admin} />
      </View>
    </View>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const { orders, now, update } = useStore();
  const [ask, setAsk] = useState(false);
  const slot = slotFromKey(o.slotKey);
  const cancel = () => update({ orders: orders.map((x) => (x.id === o.id ? { ...x, canceled: true } : x)) });
  return (
    <View style={[s.order, o.canceled && { opacity: 0.6 }]}>
      <H style={{ fontSize: 20 }}>{o.canceled ? '취소한 주문' : `${shortDate(slot.arrive)} ${weekday(slot.arrive)}요일에 받아요`}</H>
      <T>{o.lines.map((l) => `${l.name} ${l.qty}`).join(', ')}</T>
      <T>{`${o.receiver}, ${o.address}`}</T>
      <T style={{ fontWeight: '700' }}>{won(o.subtotal + o.shipping)}</T>
      {canCancel(o, now) ? (
        ask ? (
          <View style={{ gap: 8 }}>
            <T>이 주문을 취소할까요?</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><Button label="주문 취소" onPress={cancel} /></View>
              <View style={{ flex: 1 }}><Button quiet label="그대로 두기" onPress={() => setAsk(false)} /></View>
            </View>
          </View>
        ) : (
          <>
            <T style={s.hint}>{`${shortDate(slot.cutoff)} 저녁 8시까지 취소할 수 있어요`}</T>
            <Button quiet label="주문 취소" onPress={() => setAsk(true)} />
          </>
        )
      ) : (
        !o.canceled && <T style={s.hint}>조리가 시작돼 앱에서는 취소할 수 없어요</T>
      )}
    </View>
  );
}

export function Admin() {
  const { slot, orders } = useStore();
  const plan = cookingPlan(slot.key, orders);
  const packs = plan.rows.reduce((n, r) => n + r.count, 0);
  return (
    <View>
      <View style={s.hero}>
        <H style={s.title2}>{`${shortDate(slot.cook)} ${weekday(slot.cook)}요일 아침,\n${packs}팩을 만들어요`}</H>
        <DayPicker />
      </View>
      <View style={s.section}>
        <H>메뉴별 수량</H>
        {plan.rows.map(({ menu, count }) => (
          <View key={menu.id} accessible accessibilityLabel={`${menu.name} ${menu.limit}팩 중 ${count}팩`}>
            <View style={s.between}>
              <T style={{ fontWeight: '700' }}>{menu.name}</T>
              <T style={count >= menu.limit ? s.warn : undefined}>{count >= menu.limit ? `${count}팩, 마감` : `${count} / ${menu.limit}팩`}</T>
            </View>
            <View style={s.bar}><View style={[s.fill, { width: `${Math.min(100, (count / menu.limit) * 100)}%` }]} /></View>
          </View>
        ))}
      </View>
      <View style={s.section}>
        <H>장볼 재료</H>
        {plan.ingredients.map((i) => (
          <View key={i.name} style={s.between}>
            <T>{i.name}</T>
            <T style={{ fontWeight: '700' }}>{i.grams >= 1000 ? `${(i.grams / 1000).toFixed(1)}kg` : `${i.grams}g`}</T>
          </View>
        ))}
        <T style={s.hint}>다른 고객 주문은 예시 수량이고, 이 기기에서 넣은 주문이 더해져요.</T>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.yellow, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 20, gap: 16 },
  title: { fontSize: 36, lineHeight: 47 },
  title2: { fontSize: 26, lineHeight: 36 },
  search: { minHeight: 48, borderRadius: 10, backgroundColor: C.white, paddingHorizontal: 14, justifyContent: 'center' },
  input: { fontSize: 16, color: C.ink },
  heroTray: { backgroundColor: C.yellow, paddingHorizontal: 18, paddingBottom: 24 },
  tray: { height: 300, backgroundColor: C.steel, borderRadius: 26, padding: 12, flexDirection: 'row', gap: 10, borderWidth: 3, borderColor: C.white },
  trayCol: { flex: 1, gap: 10 },
  trayCell: { borderRadius: 16, overflow: 'hidden' },
  emptyCell: { flex: 1, borderRadius: 16, backgroundColor: C.white },
  section: { paddingHorizontal: 18, paddingTop: 26, gap: 12 },
  cats: { flexDirection: 'row', gap: 10 },
  cat: { flex: 1, alignItems: 'center', gap: 6 },
  catArt: { width: '100%', aspectRatio: 1, borderRadius: 14, overflow: 'hidden' },
  catText: { fontSize: 14, fontWeight: '600' },
  sample: { fontSize: 14, lineHeight: 21, color: C.soft, paddingHorizontal: 18, paddingTop: 28 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 18, paddingTop: 16 },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 15, justifyContent: 'center', backgroundColor: C.steel },
  chipOn: { backgroundColor: C.ink },
  chipText: { fontSize: 15, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 26, paddingHorizontal: 18, paddingTop: 20 },
  photo: { height: 280, overflow: 'hidden' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  big: { fontSize: 21, lineHeight: 30, fontWeight: '700' },
  arrive: { fontWeight: '700', backgroundColor: C.yellow, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, overflow: 'hidden', alignSelf: 'flex-start' },
  rows: { marginTop: 24, marginHorizontal: 18, borderTopWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line },
  key: { width: 96, color: C.soft },
  lines: { paddingHorizontal: 18 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line },
  thumb: { width: 64, height: 64, borderRadius: 12, overflow: 'hidden' },
  field: { minHeight: 50, borderWidth: 1.5, borderColor: C.line, borderRadius: 10, paddingHorizontal: 14, fontSize: 16, color: C.ink, backgroundColor: C.white },
  warn: { color: C.red, fontWeight: '700' },
  hint: { fontSize: 14, lineHeight: 21, color: C.soft },
  order: { marginHorizontal: 18, marginTop: 16, padding: 16, gap: 8, borderRadius: 14, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.line },
  bar: { height: 10, borderRadius: 5, backgroundColor: C.steel, overflow: 'hidden', marginTop: 4 },
  fill: { height: 10, backgroundColor: C.ink },
});
