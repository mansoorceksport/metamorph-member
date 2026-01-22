<script setup lang="ts">
const { apiFetch } = useApi()
const { fetchPBs, fetchSchedules } = useApi()

// Active tab
const activeTab = ref('history')
const tabs = [
    { label: 'History', value: 'history', icon: 'i-heroicons-clock' },
    { label: 'Upcoming', value: 'upcoming', icon: 'i-heroicons-calendar' }
]

// Data state
const loading = ref(true)
const loadingMore = ref(false)
const pbs = ref<any[]>([])
const workoutHistory = ref<any[]>([])
const upcomingSchedules = ref<any[]>([])
const error = ref<string | null>(null)

// Pagination state for history
const historyTotal = ref(0)
const historyHasMore = ref(false)
const historyNextCursor = ref('')

// Initial load
async function loadData() {
    loading.value = true
    error.value = null
    workoutHistory.value = []
    historyNextCursor.value = ''

    try {
        const [pbsData, historyData, schedulesData] = await Promise.all([
            fetchPBs(),
            apiFetch<any>('/v1/me/workouts/history?limit=10'),
            fetchSchedules()
        ])

        pbs.value = pbsData || []
        
        // Parse history response
        const data = historyData?.data || {}
        workoutHistory.value = data.workouts || []
        historyTotal.value = data.total || 0
        historyHasMore.value = data.has_more || false
        historyNextCursor.value = data.next_cursor || ''
        
        // Filter upcoming to only scheduled/in-progress
        const schedules = schedulesData?.schedules || []
        upcomingSchedules.value = schedules.filter((s: any) => 
            s.status === 'Scheduled' || s.status === 'In Progress'
        )
    } catch (err: any) {
        error.value = err.message || 'Failed to load workouts'
        console.error('[Workouts] Load error:', err)
    } finally {
        loading.value = false
    }
}

// Load more history items
async function loadMoreHistory() {
    if (!historyHasMore.value || loadingMore.value) return

    loadingMore.value = true
    try {
        const response = await apiFetch<any>(`/v1/me/workouts/history?limit=10&cursor=${encodeURIComponent(historyNextCursor.value)}`)
        const data = response?.data || {}
        
        const newWorkouts = data.workouts || []
        workoutHistory.value = [...workoutHistory.value, ...newWorkouts]
        historyHasMore.value = data.has_more || false
        historyNextCursor.value = data.next_cursor || ''
    } catch (err: any) {
        console.error('[Workouts] Load more error:', err)
    } finally {
        loadingMore.value = false
    }
}

// Format date for upcoming sessions
function formatScheduleDate(dateStr: string) {
    if (!dateStr) return 'TBD'
    const date = new Date(dateStr)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
        return 'Today, ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }
    if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow, ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    })
}

onMounted(() => {
    loadData()
})
</script>

<template>
    <div class="space-y-6">
        <!-- Header -->
        <div>
            <h1 class="text-2xl font-bold text-slate-900">Workouts</h1>
            <p class="text-sm text-slate-500 mt-1">Your training history and achievements</p>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="space-y-4">
            <USkeleton class="h-24 w-full rounded-xl" />
            <USkeleton class="h-32 w-full rounded-xl" />
            <USkeleton class="h-32 w-full rounded-xl" />
        </div>

        <!-- Error State -->
        <UAlert 
            v-else-if="error"
            color="error"
            icon="i-heroicons-exclamation-circle"
            title="Failed to load workouts"
            :description="error"
        />

        <!-- Content -->
        <template v-else>
            <!-- Top Lifts Carousel -->
            <TopLiftsCarousel :pbs="pbs" />

            <!-- Tab Navigation -->
            <div class="flex gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                    v-for="tab in tabs"
                    :key="tab.value"
                    :class="[
                        'flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all',
                        activeTab === tab.value 
                            ? 'bg-white text-slate-900 shadow-sm' 
                            : 'text-slate-600 hover:text-slate-900'
                    ]"
                    @click="activeTab = tab.value"
                >
                    <UIcon :name="tab.icon" class="w-4 h-4" />
                    {{ tab.label }}
                    <span 
                        v-if="tab.value === 'history'" 
                        class="ml-1 px-1.5 py-0.5 text-xs bg-slate-200 rounded-full"
                    >
                        {{ historyTotal }}
                    </span>
                    <span 
                        v-if="tab.value === 'upcoming'" 
                        class="ml-1 px-1.5 py-0.5 text-xs bg-teal-100 text-teal-700 rounded-full"
                    >
                        {{ upcomingSchedules.length }}
                    </span>
                </button>
            </div>

            <!-- History Tab -->
            <div v-if="activeTab === 'history'" class="space-y-3">
                <HistoryCard 
                    v-for="workout in workoutHistory" 
                    :key="workout.id"
                    :workout="workout"
                />

                <!-- Load More Button -->
                <div v-if="historyHasMore" class="pt-2">
                    <UButton 
                        block 
                        color="neutral" 
                        variant="soft"
                        :loading="loadingMore"
                        @click="loadMoreHistory"
                    >
                        <template v-if="!loadingMore">
                            Load More ({{ workoutHistory.length }} of {{ historyTotal }})
                        </template>
                        <template v-else>
                            Loading...
                        </template>
                    </UButton>
                </div>

                <!-- All Loaded Message -->
                <p v-else-if="workoutHistory.length > 0" class="text-center text-sm text-slate-400 py-2">
                    All {{ historyTotal }} workouts loaded
                </p>

                <!-- Empty History State -->
                <div v-if="workoutHistory.length === 0" class="text-center py-12">
                    <div class="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <UIcon name="i-heroicons-clock" class="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 class="text-lg font-medium text-slate-900 mb-2">No workouts yet</h3>
                    <p class="text-sm text-slate-500">Your completed training sessions will appear here.</p>
                </div>
            </div>

            <!-- Upcoming Tab -->
            <div v-if="activeTab === 'upcoming'" class="space-y-3">
                <UCard 
                    v-for="schedule in upcomingSchedules" 
                    :key="schedule.id"
                    class="hover:ring-2 hover:ring-teal-200 transition-all"
                >
                    <div class="flex justify-between items-start">
                        <div>
                            <div class="flex items-center gap-2">
                                <span 
                                    :class="[
                                        'w-2 h-2 rounded-full',
                                        schedule.status === 'In Progress' ? 'bg-green-500' : 'bg-teal-500'
                                    ]"
                                />
                                <h3 class="font-semibold text-slate-900">
                                    {{ formatScheduleDate(schedule.start_time) }}
                                </h3>
                            </div>
                            <p class="text-sm text-slate-600 mt-1">
                                {{ schedule.session_goal || 'Training Session' }}
                            </p>
                            <span 
                                :class="[
                                    'inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-full',
                                    schedule.status === 'In Progress' 
                                        ? 'bg-green-50 text-green-600' 
                                        : 'bg-slate-100 text-slate-600'
                                ]"
                            >
                                {{ schedule.status }}
                            </span>
                        </div>
                        <UIcon name="i-heroicons-chevron-right" class="w-5 h-5 text-slate-300" />
                    </div>
                </UCard>

                <!-- Empty Upcoming State -->
                <div v-if="upcomingSchedules.length === 0" class="text-center py-12">
                    <div class="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <UIcon name="i-heroicons-calendar" class="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 class="text-lg font-medium text-slate-900 mb-2">No upcoming sessions</h3>
                    <p class="text-sm text-slate-500">Your scheduled training sessions will appear here.</p>
                </div>
            </div>
        </template>
    </div>
</template>
