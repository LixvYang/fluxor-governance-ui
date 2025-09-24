import { useAuth } from '~/composables/useAuth';

// This middleware checks if the user is authenticated before allowing access to a route.
export default defineNuxtRouteMiddleware((to, from) => {
  // on server side, we don't have auth state yet, so we allow it.
  // The page will re-evaluate on client side.
  if (process.server) return;

  const { isAuthenticated, initiateLogin } = useAuth();

  // If the user is not authenticated, redirect to the Mixin login page.
  if (!isAuthenticated.value) {
    console.log('Unauthenticated access to a protected route. Redirecting to login.');
    initiateLogin();
    return false; // Abort the current navigation
  }
});
