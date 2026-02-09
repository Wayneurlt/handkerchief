export default defineNuxtRouteMiddleware(async () => {
  if (process.server) return;
  
  try {
    const { loggedIn } = useUserSession();
    if (loggedIn.value) {
      return navigateTo("/app");
    }
  } catch (error) {
    console.error("IsAuth middleware error:", error);
  }
});
  