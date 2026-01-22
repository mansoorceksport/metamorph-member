<script setup lang="ts">
const { apiFetch } = useApi()

// Pagination state
const scans = ref<any[]>([])
const isLoading = ref(true)
const isLoadingMore = ref(false)
const error = ref<string | null>(null)
const hasMore = ref(false)
const nextCursor = ref<string>('')
const total = ref(0)

// Initial load
async function loadScans() {
    isLoading.value = true
    error.value = null
    scans.value = []
    nextCursor.value = ''
    
    try {
        const response = await apiFetch<any>('/v1/me/scans?limit=10')
        const data = response?.data || {}
        scans.value = data.items || []
        hasMore.value = data.has_more || false
        nextCursor.value = data.next_cursor || ''
        total.value = data.total || 0
    } catch (err: any) {
        error.value = err.message || 'Failed to load scans'
        console.error('[Scans] Load error:', err)
    } finally {
        isLoading.value = false
    }
}

// Load more (infinite scroll)
async function loadMore() {
    if (!hasMore.value || isLoadingMore.value) return
    
    isLoadingMore.value = true
    try {
        const response = await apiFetch<any>(`/v1/me/scans?limit=10&cursor=${encodeURIComponent(nextCursor.value)}`)
        const data = response?.data || {}
        const newItems = data.items || []
        scans.value = [...scans.value, ...newItems]
        hasMore.value = data.has_more || false
        nextCursor.value = data.next_cursor || ''
    } catch (err: any) {
        console.error('[Scans] Load more error:', err)
    } finally {
        isLoadingMore.value = false
    }
}

// Format date for display
function formatDate(dateStr: string) {
    if (!dateStr) return 'Unknown date'
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    })
}

onMounted(() => {
    loadScans()
})
</script>

<template>
    <div class="space-y-6">
        <!-- Header -->
        <div>
            <h1 class="text-2xl font-bold text-slate-900">InBody History</h1>
            <p class="text-sm text-slate-500 mt-1">Track your body composition over time</p>
        </div>

        <!-- Upload Button -->
        <UButton 
            to="/scans/digitize" 
            color="primary" 
            block 
            icon="i-heroicons-camera"
        >
            Upload New Scan
        </UButton>

        <!-- Loading State -->
        <div v-if="isLoading" class="space-y-4">
            <USkeleton v-for="i in 3" :key="i" class="h-24 w-full rounded-xl" />
        </div>

        <!-- Error State -->
        <UAlert 
            v-else-if="error"
            color="error"
            icon="i-heroicons-exclamation-circle"
            title="Failed to load scans"
            :description="error"
        />

        <!-- Scans List -->
        <div v-else class="space-y-4">
            <NuxtLink 
                v-for="scan in scans" 
                :key="scan.id"
                :to="`/scans/${scan.id}`"
                class="block"
            >
                <UCard class="hover:ring-2 hover:ring-teal-200 transition-all cursor-pointer">
                    <div class="flex justify-between items-start">
                        <div>
                            <h3 class="font-semibold text-slate-900">
                                {{ formatDate(scan.test_date_time) }}
                            </h3>
                            <div class="mt-2 grid grid-cols-3 gap-4 text-sm">
                                <div>
                                    <p class="text-slate-500">Weight</p>
                                    <p class="font-medium text-slate-900">{{ scan.weight?.toFixed(1) || '--' }} kg</p>
                                </div>
                                <div>
                                    <p class="text-slate-500">Body Fat</p>
                                    <p class="font-medium text-orange-600">{{ scan.pbf?.toFixed(1) || '--' }}%</p>
                                </div>
                                <div>
                                    <p class="text-slate-500">Muscle</p>
                                    <p class="font-medium text-teal-600">{{ scan.smm?.toFixed(1) || '--' }} kg</p>
                                </div>
                            </div>
                        </div>
                        <UIcon name="i-heroicons-chevron-right" class="w-5 h-5 text-slate-400" />
                    </div>
                </UCard>
            </NuxtLink>

            <!-- Load More Button -->
            <div v-if="hasMore" class="pt-2">
                <UButton 
                    block 
                    color="neutral" 
                    variant="soft"
                    :loading="isLoadingMore"
                    @click="loadMore"
                >
                    <template v-if="!isLoadingMore">
                        Load More ({{ scans.length }} of {{ total }})
                    </template>
                    <template v-else>
                        Loading...
                    </template>
                </UButton>
            </div>

            <!-- All Loaded Message -->
            <p v-else-if="scans.length > 0" class="text-center text-sm text-slate-400 py-2">
                All {{ total }} scans loaded
            </p>

            <!-- Empty State -->
            <div v-if="scans.length === 0" class="text-center py-12">
                <div class="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <UIcon name="i-heroicons-document-chart-bar" class="w-8 h-8 text-slate-400" />
                </div>
                <h3 class="text-lg font-medium text-slate-900 mb-2">No scans yet</h3>
                <p class="text-sm text-slate-500 mb-4">Upload your first InBody scan to start tracking your progress.</p>
                <UButton 
                    to="/scans/digitize" 
                    color="primary"
                    icon="i-heroicons-camera"
                >
                    Upload First Scan
                </UButton>
            </div>
        </div>
    </div>
</template>
