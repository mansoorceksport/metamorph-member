/**
 * API Composable for Member App
 * Provides authenticated API calls with automatic 401 retry
 */

export function useApi() {
    const { metamorphToken } = useAuth()
    const { refreshAccessToken, setAccessToken } = useTokenRefresh()

    /**
     * Make an authenticated API request with automatic 401 retry
     */
    async function apiFetch<T>(
        endpoint: string,
        options: {
            method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
            body?: any
            query?: Record<string, string | number>
        } = {},
        _retried = false // Internal flag to prevent infinite retry
    ): Promise<T> {
        const token = metamorphToken.value
        if (!token && !_retried) {
            // Try to refresh first
            const refreshed = await refreshAccessToken()
            if (!refreshed) {
                throw new Error('Not authenticated')
            }
            // Retry with fresh token
            return apiFetch<T>(endpoint, options, true)
        }

        if (!token) {
            throw new Error('Not authenticated')
        }

        const url = `/api${endpoint}`
        const queryParams = new URLSearchParams()
        if (options.query) {
            Object.entries(options.query).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    queryParams.set(key, String(value))
                }
            })
        }
        const fullUrl = queryParams.toString() ? `${url}?${queryParams}` : url

        try {
            const response = await $fetch<T>(fullUrl, {
                method: options.method || 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: options.body,
                credentials: 'include', // Include cookies for refresh
            })

            return response
        } catch (error: any) {
            // Check for 401 and attempt token refresh if not already retried
            if ((error?.response?.status === 401 || error?.status === 401) && !_retried) {
                console.log('[API] Got 401, attempting token refresh...')

                try {
                    // Try to refresh the token
                    const refreshResponse = await $fetch<{
                        token: string
                        expires_in: number
                    }>('/api/v1/auth/refresh', {
                        method: 'POST',
                        credentials: 'include',
                    })

                    if (refreshResponse?.token) {
                        // Update the token cookie
                        setAccessToken(refreshResponse.token, refreshResponse.expires_in)
                        console.log('[API] Token refreshed, retrying original request...')

                        // Retry the original request with new token
                        return await apiFetch<T>(endpoint, options, true)
                    }
                } catch (refreshError) {
                    console.error('[API] Token refresh failed:', refreshError)
                    // Clear token - this will trigger redirect to login
                    const tokenCookie = useCookie('metamorph-token')
                    tokenCookie.value = null

                    // Redirect to login
                    if (import.meta.client) {
                        navigateTo('/login')
                    }
                }
            }

            throw error
        }
    }

    // ============================================
    // MEMBER-SPECIFIC ENDPOINTS
    // ============================================

    /**
     * Fetch member dashboard data
     */
    async function fetchDashboard() {
        return await apiFetch<{
            remaining_sessions: number
            total_sessions: number
            next_schedule: any | null
            latest_scan: any | null
            top_pbs: any[]
            contracts: any[]
        }>('/v1/me/dashboard')
    }

    /**
     * Fetch member's personal bests
     */
    async function fetchPBs() {
        return await apiFetch<any[]>('/v1/me/pbs')
    }

    /**
     * Fetch volume history for XP chart
     */
    async function fetchVolumeHistory(limit = 30) {
        return await apiFetch<{ volumes: any[] }>('/v1/me/volume-history', {
            query: { limit }
        })
    }

    /**
     * Fetch upcoming schedules
     */
    async function fetchSchedules() {
        return await apiFetch<{ schedules: any[] }>('/v1/me/schedules')
    }

    /**
     * Fetch member's contracts
     */
    async function fetchContracts() {
        return await apiFetch<any[]>('/v1/me/contracts')
    }

    return {
        // Raw API call
        apiFetch,

        // Member endpoints
        fetchDashboard,
        fetchPBs,
        fetchVolumeHistory,
        fetchSchedules,
        fetchContracts
    }
}
