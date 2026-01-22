<script setup lang="ts">
interface WorkoutHistoryItem {
    id: string
    date: string
    session_goal: string
    total_volume: number
    total_sets: number
    exercise_count: number
    has_new_pb: boolean
}

const props = defineProps<{
    workout: WorkoutHistoryItem
}>()

function formatDate(dateStr: string) {
    if (!dateStr) return 'Unknown date'
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    })
}

function formatVolume(volume: number) {
    if (!volume) return '0'
    if (volume >= 1000) {
        return (volume / 1000).toFixed(1) + 'k'
    }
    return volume.toFixed(0)
}
</script>

<template>
    <NuxtLink :to="`/workouts/${workout.id}`" class="block">
        <UCard class="hover:ring-2 hover:ring-teal-200 transition-all cursor-pointer">
        <div class="flex justify-between items-start">
            <div class="flex-1">
                <!-- Date & Session Goal -->
                <div class="flex items-center gap-2">
                    <h3 class="font-semibold text-slate-900">
                        {{ formatDate(workout.date) }}
                    </h3>
                    <!-- PR Badge -->
                    <span 
                        v-if="workout.has_new_pb" 
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 text-teal-600 text-xs font-medium"
                    >
                        <UIcon name="i-heroicons-trophy-solid" class="w-3 h-3" />
                        New PB
                    </span>
                </div>
                
                <!-- Session Goal -->
                <p class="text-sm text-slate-600 mt-1">
                    {{ workout.session_goal || 'Training Session' }}
                </p>
                
                <!-- Volume Stats -->
                <div class="flex items-center gap-4 mt-3 text-sm">
                    <div class="flex items-center gap-1.5">
                        <div class="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center">
                            <UIcon name="i-heroicons-scale" class="w-3.5 h-3.5 text-slate-500" />
                        </div>
                        <span class="font-medium text-slate-900">{{ formatVolume(workout.total_volume) }} kg</span>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <div class="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center">
                            <UIcon name="i-heroicons-list-bullet" class="w-3.5 h-3.5 text-slate-500" />
                        </div>
                        <span class="text-slate-600">{{ workout.exercise_count || 0 }} exercises</span>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <div class="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center">
                            <UIcon name="i-heroicons-arrow-path" class="w-3.5 h-3.5 text-slate-500" />
                        </div>
                        <span class="text-slate-600">{{ workout.total_sets }} sets</span>
                    </div>
                </div>
            </div>
            
            <!-- Chevron -->
            <UIcon name="i-heroicons-chevron-right" class="w-5 h-5 text-slate-300" />
        </div>
    </UCard>
    </NuxtLink>
</template>
