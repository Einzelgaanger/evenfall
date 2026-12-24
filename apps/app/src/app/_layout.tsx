import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { router, SplashScreen, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Literata_400Regular } from '@expo-google-fonts/literata/400Regular';
import { Literata_500Medium } from '@expo-google-fonts/literata/500Medium';
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold';
import { APP } from '@app/core';
import { StoreProvider, useStore } from '@/store/store';
import { loadSession } from '@/store/account';
import { onReminderPressed } from '@/reminders';

void SplashScreen.preventAutoHideAsync();

export default function Root() {
  const [fonts] = useFonts({ Literata_400Regular, Literata_500Medium, HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold });
  return fonts ? <StoreProvider><Pages /></StoreProvider> : null;
}
function Pages() {
  const { ready, me } = useStore(), path = usePathname();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => { if (ready) void SplashScreen.hideAsync(); }, [ready]);
  useEffect(() => { if (ready) void loadSession().then((s) => setSignedIn(!!s)); }, [ready, path]);
  useEffect(() => {
    if (!ready || signedIn !== false) return;
    if (path === '/sign-in' || path === '/support') return;
    router.replace('/sign-in');
  }, [ready, signedIn, path]);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = APP.name;
    if (!document.querySelector('link[rel="manifest"]')) { const link = document.createElement('link'); link.rel = 'manifest'; link.href = '/manifest.webmanifest'; document.head.appendChild(link); }
    if (!document.querySelector('link[rel="apple-touch-icon"]')) { const icon = document.createElement('link'); icon.rel = 'apple-touch-icon'; icon.href = '/icon-192.png'; document.head.appendChild(icon); }
    if (!document.querySelector('meta[name="theme-color"]')) { const meta = document.createElement('meta'); meta.name = 'theme-color'; meta.content = '#0d3236'; document.head.appendChild(meta); }
    if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js');
  }, []);
  useEffect(() => onReminderPressed((kind, period) => router.push(kind === 'day' ? { pathname: '/review/[date]', params: { date: period } } : kind === 'year' ? '/year' : { pathname: '/close/[kind]/[period]', params: { kind, period } })), []);
  if (!ready || signedIn === null) return null;
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="support" options={{ presentation: 'modal' }} />
        <Stack.Screen name="sign-in" />
        <Stack.Protected guard={signedIn && !me.joined}><Stack.Screen name="hello" /></Stack.Protected>
        <Stack.Protected guard={signedIn && !!me.joined}><Stack.Screen name="(tabs)" /><Stack.Screen name="review/[date]" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} /><Stack.Screen name="close/[kind]/[period]" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} /><Stack.Screen name="wrap" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} /><Stack.Screen name="month-wrap/[period]" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} /><Stack.Screen name="day/[date]" /><Stack.Screen name="goal/[id]" /><Stack.Screen name="you" /></Stack.Protected>
      </Stack>
    </>
  );
}
