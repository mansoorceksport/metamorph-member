/**
 * Member Dashboard Data Composable
 * Fetches and caches dashboard data using authenticated API
 */
export const useMemberData = () => {
    const { fetchDashboard, fetchVolumeHistory: fetchVolume, fetchPBs: fetchPersonalBests } = useApi()

    const loading = ref(false)
    const error = ref<string | null>(null)

    // Dashboard data
    const dashboard = ref<{
        remaining_sessions: number
        total_sessions: number
        next_schedule: any | null
        latest_scan: any | null
        top_pbs: any[]
        contracts: any[]
        first_login_at?: string | null  // Activity tracking - for trial calculation
    } | null>(null)

    // Volume history for XP chart
    const volumeHistory = ref<{
        date: string
        total_volume: number
        total_sets: number
        total_reps: number
    }[]>([])

    // Personal bests
    const pbs = ref<any[]>([])

    // Trial status - calculated from first_login_at (14 days trial)
    const trialDaysRemaining = computed(() => {
        // Use first_login_at if available (new users)
        if (dashboard.value?.first_login_at) {
            const firstLogin = new Date(dashboard.value.first_login_at)
            const trialEnd = new Date(firstLogin.getTime() + 14 * 24 * 60 * 60 * 1000)
            const now = new Date()
            const remaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
            return remaining > 0 && remaining <= 14 ? remaining : null
        }

        // Fallback for legacy users: use earliest contract creation date
        if (!dashboard.value?.contracts?.length) return null
        const contracts = dashboard.value.contracts
        const earliest = contracts
            .map((c: any) => new Date(c.created_at))
            .sort((a: Date, b: Date) => a.getTime() - b.getTime())[0]

        if (!earliest) return null

        const trialEnd = new Date(earliest.getTime() + 14 * 24 * 60 * 60 * 1000)
        const now = new Date()
        const remaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
        return remaining > 0 && remaining <= 14 ? remaining : null
    })

    // Renewal pulse when <= 2 sessions remaining
    const showRenewalPulse = computed(() => {
        return dashboard.value?.remaining_sessions !== undefined &&
            dashboard.value.remaining_sessions <= 2 &&
            dashboard.value.remaining_sessions > 0
    })

    // Has active package
    const hasActivePackage = computed(() => {
        return (dashboard.value?.remaining_sessions ?? 0) > 0
    })

    const loadDashboard = async () => {
        loading.value = true
        error.value = null

        try {
            const data = await fetchDashboard()
            dashboard.value = data
        } catch (err: any) {
            error.value = err.message || 'Failed to fetch dashboard'
            console.error('[MemberData] Dashboard fetch error:', err)
        } finally {
            loading.value = false
        }
    }

    const loadVolumeHistory = async (limit = 30) => {
        try {
            const data = await fetchVolume(limit)
            volumeHistory.value = data.volumes || []
        } catch (err: any) {
            console.error('[MemberData] Volume history fetch error:', err)
        }
    }

    const loadPBs = async () => {
        try {
            const data = await fetchPersonalBests()
            pbs.value = data || []
        } catch (err: any) {
            console.error('[MemberData] PBs fetch error:', err)
        }
    }

    // Load all dashboard data in parallel
    const loadAll = async () => {
        await Promise.all([
            loadDashboard(),
            loadVolumeHistory(),
            loadPBs()
        ])
    }

    return {
        // State
        loading: readonly(loading),
        error: readonly(error),
        dashboard: readonly(dashboard),
        volumeHistory: readonly(volumeHistory),
        pbs: readonly(pbs),

        // Computed
        trialDaysRemaining,
        showRenewalPulse,
        hasActivePackage,

        // Actions
        loadDashboard,
        loadVolumeHistory,
        loadPBs,
        loadAll
    }
}
