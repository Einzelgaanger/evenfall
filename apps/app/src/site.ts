// Where the website lives. The yearly review is a page there, not inside the app yet.
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';

export function siteUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.location.pathname === '/app' || window.location.pathname.startsWith('/app/')) return window.location.origin;
    return process.env.EXPO_PUBLIC_SITE_URL || 'http://localhost:3000';
  }
  return process.env.EXPO_PUBLIC_SITE_URL || 'http://localhost:3000';
}

export function yearReviewUrl() {
  return `${siteUrl()}/2026.html`;
}

export function openYearReview() {
  const url = yearReviewUrl();
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.assign(url);
  else void Linking.openURL(url);
}

export async function openYearIfSignedIn(goSignIn: () => void) {
  const { loadSession } = await import('@/store/account');
  if (!(await loadSession())) return goSignIn();
  openYearReview();
}
