import { useAuth } from '~/composables/useAuth'

export default defineNuxtPlugin((nuxtApp) => {
  // We want this to run on the client side after the app is hydrated
  // to ensure window and localStorage are available.
  nuxtApp.hook('app:mounted', () => {
    const { initializeAuth } = useAuth();
    initializeAuth();
  });
});
