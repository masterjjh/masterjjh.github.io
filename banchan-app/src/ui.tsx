import React from 'react';
import { Pressable, StyleSheet, Text, TextProps, View } from 'react-native';
import { Dish } from './Dish';
import { Menu } from './menu';
import { shortDate, timeLeft, weekday } from './schedule';
import { remaining, won } from './shop';
import { useStore } from './store';
import { C, DISPLAY } from './theme';

export const T = ({ style, ...p }: TextProps) => <Text {...p} style={[s.text, style]} />;
export const H = ({ style, ...p }: TextProps) => <Text accessibilityRole="header" {...p} style={[s.h, style]} />;

export function Button({ label, onPress, disabled, quiet }: { label: string; onPress: () => void; disabled?: boolean; quiet?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, quiet && s.btnQuiet, disabled && s.btnOff, pressed && { opacity: 0.75 }]}
    >
      <T style={[s.btnText, quiet && { color: C.ink }, disabled && { color: C.soft }]}>{label}</T>
    </Pressable>
  );
}

export function Stepper({ menu }: { menu: Menu }) {
  const { cart, setQty, slot, orders } = useStore();
  const qty = cart[menu.id] ?? 0;
  const left = remaining(menu, slot.key, orders);
  if (qty === 0)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={left ? `${menu.name} 담기` : `${menu.name} 품절`}
        disabled={left === 0}
        onPress={() => setQty(menu.id, 1)}
        style={[s.add, left === 0 && s.btnOff]}
      >
        <T style={[s.addText, left === 0 && { color: C.soft }]}>{left ? '담기' : '품절'}</T>
      </Pressable>
    );
  return (
    <View style={s.stepper}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${menu.name} 하나 빼기`} onPress={() => setQty(menu.id, qty - 1)} style={s.step}>
        <T style={s.stepText}>−</T>
      </Pressable>
      <T style={s.qty}>{qty}</T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${menu.name} 하나 더`}
        disabled={qty >= left}
        onPress={() => setQty(menu.id, qty + 1)}
        style={[s.step, qty >= left && { opacity: 0.3 }]}
      >
        <T style={s.stepText}>+</T>
      </Pressable>
    </View>
  );
}

export function StockNote({ menu }: { menu: Menu }) {
  const { slot, orders } = useStore();
  const left = remaining(menu, slot.key, orders);
  if (left > 5) return null;
  return <T style={s.stock}>{left === 0 ? `${weekday(slot.arrive)}요일은 품절` : `${left}팩 남음`}</T>;
}

export function DayPicker() {
  const { slots, slot, pickSlot, now } = useStore();
  return (
    <View>
      <View style={s.days} accessibilityRole="radiogroup" accessibilityLabel="받을 날">
        {slots.map((d) => {
          const on = d.key === slot.key;
          return (
            <Pressable key={d.key} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => pickSlot(d.key)} style={[s.day, on && s.dayOn]}>
              <Text style={[s.dayName, on && { color: C.yellow }]}>{weekday(d.arrive)}</Text>
              <T style={[s.dayDate, on && { color: C.white }]}>{shortDate(d.arrive)}</T>
            </Pressable>
          );
        })}
      </View>
      <T style={s.cutoff}>
        {`${weekday(slot.cutoff)}요일 저녁 8시 마감, ${timeLeft(slot, now)} 남음`}
      </T>
    </View>
  );
}

export function MenuCard({ menu, onOpen }: { menu: Menu; onOpen: () => void }) {
  return (
    <View style={s.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${menu.name} 자세히 보기`} onPress={onOpen}>
        <View style={s.tile}><Dish id={menu.id} /></View>
        <T style={s.name}>{menu.name}</T>
        <T style={s.meta}>{menu.weight}</T>
      </Pressable>
      <View style={s.cardFoot}>
        <T style={s.price}>{won(menu.price)}</T>
        <StockNote menu={menu} />
      </View>
      <Stepper menu={menu} />
    </View>
  );
}

const s = StyleSheet.create({
  text: { color: C.ink, fontSize: 16, lineHeight: 24 },
  h: { color: C.ink, fontSize: 22, lineHeight: 30, fontFamily: DISPLAY },
  btn: { minHeight: 54, borderRadius: 10, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  btnQuiet: { backgroundColor: C.steel },
  btnOff: { backgroundColor: C.steel, borderColor: C.steel },
  btnText: { color: C.white, fontSize: 17, fontWeight: '700' },
  add: { minHeight: 44, borderRadius: 8, borderWidth: 1.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  addText: { fontWeight: '700' },
  stepper: { height: 44, borderRadius: 8, backgroundColor: C.yellow, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  step: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 22, fontWeight: '700' },
  qty: { fontWeight: '700', minWidth: 20, textAlign: 'center' },
  stock: { color: C.red, fontSize: 14, fontWeight: '700' },
  days: { flexDirection: 'row', gap: 8 },
  day: { flex: 1, minHeight: 76, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: C.ink },
  dayName: { fontFamily: DISPLAY, fontSize: 26, lineHeight: 34, color: C.ink },
  dayDate: { fontSize: 14, lineHeight: 20 },
  cutoff: { marginTop: 10, fontSize: 15, fontWeight: '600' },
  card: { width: '48%', gap: 6, justifyContent: 'space-between' },
  tile: { aspectRatio: 1.15, borderRadius: 10, overflow: 'hidden', marginBottom: 8 },
  name: { fontWeight: '700' },
  meta: { fontSize: 14, lineHeight: 20, color: C.soft },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  price: { fontSize: 17, fontWeight: '700' },
});
