import { GasoekOne_400Regular } from '@expo-google-fonts/gasoek-one/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Category, menuById } from './src/menu';
import { Admin, CartScreen, Detail, Go, Home, MenuList, Orders } from './src/screens';
import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';
import { Button, H, Stepper, T } from './src/ui';

type Tab = 'home' | 'menu' | 'cart' | 'orders';
const TABS: [Tab, string][] = [['home', '홈'], ['menu', '반찬'], ['cart', '반찬통'], ['orders', '내 주문']];

export default function App() {
  const [ready, error] = useFonts({ GasoekOne_400Regular });
  if (!ready && !error) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider><Shell /></StoreProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

function Shell() {
  const [tab, setTab] = useState<Tab>('home');
  const [sub, setSub] = useState<{ admin: true } | { detail: string } | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const { cart } = useStore();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const detail = sub && 'detail' in sub ? menuById(sub.detail) : null;

  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [tab, sub]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const h = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sub) setSub(null);
      else if (tab !== 'home') setTab('home');
      else return false;
      return true;
    });
    return () => h.remove();
  }, [sub, tab]);

  const go: Go = {
    detail: (id) => setSub({ detail: id }),
    tab: (t) => { setSub(null); if (t === 'menu') setCategory(null); setTab(t); },
    category: (c) => { setSub(null); setCategory(c); setTab('menu'); },
    admin: () => setSub({ admin: true }),
  };

  return (
    <View style={s.outer}>
      <SafeAreaView style={s.app} edges={['top', 'bottom']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.top}>
            {sub ? (
              <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={() => setSub(null)} style={s.back}><T style={{ fontWeight: '700' }}>‹ 뒤로</T></Pressable>
            ) : (
              <H style={{ fontSize: 24 }}>반찬요일</H>
            )}
          </View>
          <ScrollView ref={scroll} style={s.scroll} contentContainerStyle={{ paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
            {detail ? <Detail id={detail.id} />
              : sub ? <Admin />
              : tab === 'home' ? <Home go={go} />
              : tab === 'menu' ? <MenuList go={go} category={category} setCategory={setCategory} />
              : tab === 'cart' ? <CartScreen go={go} />
              : <Orders go={go} />}
          </ScrollView>
          {detail ? (
            <View style={s.buy}>
              <View style={{ flex: 1 }}><Stepper menu={detail} /></View>
              {count > 0 && <View style={{ flex: 1 }}><Button label={`반찬통 보기 (${count})`} onPress={() => go.tab('cart')} /></View>}
            </View>
          ) : (
            <View style={s.tabs} accessibilityRole="tablist">
              {TABS.map(([k, label]) => {
                const on = !sub && tab === k;
                return (
                  <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} aria-selected={on} onPress={() => go.tab(k)} style={s.tab}>
                    <T style={[s.tabText, on && s.tabOn]}>{k === 'cart' && count ? `${label} ${count}` : label}</T>
                  </Pressable>
                );
              })}
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1, backgroundColor: C.ink, alignItems: 'center' },
  app: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: C.yellow },
  top: { minHeight: 52, paddingHorizontal: 18, justifyContent: 'center', backgroundColor: C.yellow },
  back: { minHeight: 44, minWidth: 64, justifyContent: 'center' },
  scroll: { flex: 1, backgroundColor: C.white },
  buy: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: C.white, borderTopWidth: 1, borderColor: C.line },
  tabs: { flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderColor: C.line },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 15, color: C.soft },
  tabOn: { color: C.ink, fontWeight: '800', borderBottomWidth: 4, borderColor: C.yellow },
});
