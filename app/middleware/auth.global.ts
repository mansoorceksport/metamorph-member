export default defineNuxtRouteMiddleware(async (to) => {
    // Skip middleware on server - let client handle auth state
    if (import.meta.server) return

    const { isAuthenticated, loading } = useAuth()
    const { ensureValidToken, isTokenExpiringSoon } = useTokenRefresh()

    // Wait for auth state to be initialized
    if (loading.value) return

    // Allow access to login page without auth
    if (to.path === '/login') {
        // If authenticated, redirect away from login
        if (isAuthenticated.value) {
            return navigateTo('/')
        }
        return
    }

    // Protect all other routes
    if (!isAuthenticated.value) {
        // Try to refresh token (user might have valid refresh cookie)
        const refreshed = await ensureValidToken()
        if (!refreshed) {
            return navigateTo('/login?reason=session_expired')
        }
        // Token refreshed, allow navigation
        return
    }

    // Proactively refresh if token is about to expire
    if (isTokenExpiringSoon()) {
        console.log('[Auth Middleware] Token expiring soon, refreshing...')
        const refreshed = await ensureValidToken()
        if (!refreshed) {
            return navigateTo('/login?reason=session_expired')
        }
    }
})

