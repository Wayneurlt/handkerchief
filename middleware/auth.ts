export default defineNuxtRouteMiddleware(async () => {
  if (process.server) return;
  
  try {
    const { loggedIn } = useUserSession();
    if (!loggedIn.value) {
      return navigateTo("/auth/login");
    }
  } catch (error) {
    console.error("Auth middleware error:", error);
  }
});
