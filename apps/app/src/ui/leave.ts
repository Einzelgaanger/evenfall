import { router } from 'expo-router';
// Back to where they were. After a refresh in the browser there's nowhere to go back to, so go home instead.
export const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
