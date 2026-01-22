<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { apiFetch } = useApi()

const workoutId = computed(() => route.params.id as string)
const loading = ref(true)
const error = ref<string | null>(null)
const workout = ref<any>(null)

async function loadWorkout() {
    loading.value = true
    error.value = null

    try {
        const response = await apiFetch<any>(`/v1/me/workouts/${workoutId.value}`)
        workout.value = response?.data || null
    } catch (err: any) {
        error.value = err.message || 'Failed to load workout'
        console.error('[WorkoutDetail] Load error:', err)
    } finally {
        loading.value = false
    }
}

function formatDate(dateStr: string) {
    if (!dateStr) return 'Unknown date'
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    })
}

function formatVolume(volume: number) {
    if (!volume) return '0'
    if (volume >= 1000) {
        return (volume / 1000).toFixed(1) + 'k'
    }
    return volume.toFixed(0)
}

function goBack() {
    router.push('/workouts')
}

onMounted(() => {
    loadWorkout()
})
</script>

<template>
    <div class="space-y-6">
        <!-- Header with Back Button -->
        <div class="flex items-center gap-3">
            <button 
                @click="goBack"
                class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
            >
                <UIcon name="i-heroicons-arrow-left" class="w-5 h-5 text-slate-600" />
            </button>
            <div>
                <h1 class="text-xl font-bold text-slate-900">Workout Details</h1>
                <p v-if="workout" class="text-sm text-slate-500">{{ formatDate(workout.date) }}</p>
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="space-y-4">
            <USkeleton class="h-24 w-full rounded-xl" />
            <USkeleton class="h-48 w-full rounded-xl" />
            <USkeleton class="h-48 w-full rounded-xl" />
        </div>

        <!-- Error State -->
        <UAlert 
            v-else-if="error"
            color="error"
            icon="i-heroicons-exclamation-circle"
            title="Failed to load workout"
            :description="error"
        />

        <!-- Workout Content -->
        <template v-else-if="workout">
            <!-- Session Summary Card -->
            <UCard class="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
                <div class="space-y-4">
                    <h2 class="text-lg font-semibold">
                        {{ workout.session_goal || 'Training Session' }}
                    </h2>
                    
                    <div class="grid grid-cols-3 gap-4">
                        <div class="text-center">
                            <p class="text-2xl font-bold">{{ formatVolume(workout.total_volume) }}</p>
                            <p class="text-xs text-teal-100">kg volume</p>
                        </div>
                        <div class="text-center">
                            <p class="text-2xl font-bold">{{ workout.exercise_count }}</p>
                            <p class="text-xs text-teal-100">exercises</p>
                        </div>
                        <div class="text-center">
                            <p class="text-2xl font-bold">{{ workout.total_sets }}</p>
                            <p class="text-xs text-teal-100">sets</p>
                        </div>
                    </div>
                </div>
            </UCard>

            <!-- Exercises List -->
            <div class="space-y-4">
                <h3 class="text-lg font-semibold text-slate-900">Exercises</h3>
                
                <UCard 
                    v-for="exercise in workout.exercises" 
                    :key="exercise.exercise_id"
                    class="overflow-hidden"
                >
                    <!-- Exercise Header -->
                    <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                                <UIcon name="i-heroicons-fire" class="w-5 h-5 text-slate-500" />
                            </div>
                            <div>
                                <h4 class="font-semibold text-slate-900">
                                    {{ exercise.exercise_name || 'Unknown Exercise' }}
                                </h4>
                                <p class="text-xs text-slate-500">{{ exercise.sets.length }} sets</p>
                            </div>
                        </div>
                        
                        <!-- PR Badge -->
                        <span 
                            v-if="exercise.is_pr" 
                            class="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-teal-50 text-teal-600 text-xs font-medium"
                        >
                            <UIcon name="i-heroicons-trophy-solid" class="w-3 h-3" />
                            PR
                        </span>
                    </div>
                    
                    <!-- Sets Table -->
                    <div class="bg-slate-50 rounded-lg overflow-hidden">
                        <table class="w-full text-sm">
                            <thead>
                                <tr class="text-slate-500 text-xs uppercase">
                                    <th class="py-2 px-3 text-left font-medium">Set</th>
                                    <th class="py-2 px-3 text-center font-medium">Weight</th>
                                    <th class="py-2 px-3 text-center font-medium">Reps</th>
                                    <th class="py-2 px-3 text-right font-medium">Volume</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200">
                                <tr 
                                    v-for="set in exercise.sets" 
                                    :key="set.set_index"
                                    class="bg-white"
                                >
                                    <td class="py-2.5 px-3 text-slate-600">{{ set.set_index }}</td>
                                    <td class="py-2.5 px-3 text-center font-medium text-slate-900">{{ set.weight }} kg</td>
                                    <td class="py-2.5 px-3 text-center font-medium text-slate-900">{{ set.reps }}</td>
                                    <td class="py-2.5 px-3 text-right text-slate-500">{{ (set.weight * set.reps).toFixed(0) }} kg</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </UCard>
                
                <!-- Empty Exercises -->
                <div v-if="workout.exercises?.length === 0" class="text-center py-8">
                    <UIcon name="i-heroicons-clipboard-document-list" class="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p class="text-slate-500">No exercise data recorded</p>
                </div>
            </div>
        </template>
    </div>
</template>
