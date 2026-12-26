import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { nextSlots, Slot } from './schedule';
import { Cart, Order } from './shop';

const KEY = 'banchan-app-v1';
type Saved = { cart: Cart; orders: Order[]; receiver: string; address: string };
const EMPTY: Saved = { cart: {}, orders: [], receiver: '', address: '' };

type Store = Saved & {
  now: Date;
  slots: Slot[];
  slot: Slot;
  pickSlot: (key: string) => void;
  setQty: (id: string, qty: number) => void;
  update: (patch: Partial<Saved>) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [slotKey, setSlotKey] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setSaved({ ...EMPTY, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setLoaded(true));
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
  }, [saved, loaded]);

  const value = useMemo<Store>(() => {
    const slots = nextSlots(now, 3);
    return {
      ...saved,
      now,
      slots,
      slot: slots.find((s) => s.key === slotKey) ?? slots[0],
      pickSlot: setSlotKey,
      setQty: (id, qty) =>
        setSaved((s) => {
          const cart = { ...s.cart };
          if (qty > 0) cart[id] = qty;
          else delete cart[id];
          return { ...s, cart };
        }),
      update: (patch) => setSaved((s) => ({ ...s, ...patch })),
    };
  }, [saved, now, slotKey]);

  return loaded ? <Ctx.Provider value={value}>{children}</Ctx.Provider> : null;
}

export const useStore = () => useContext(Ctx)!;
