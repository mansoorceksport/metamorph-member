<script setup lang="ts">
interface PersonalBest {
    id: string
    exercise_id: string
    exercise_name: string
    weight: number
    reps: number
    achieved_at: string
}

interface Props {
    pbs: PersonalBest[]
}

defineProps<Props>()

const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<template>
    <UCard>
        <template #header>
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <UIcon name="i-heroicons-trophy" class="w-5 h-5 text-amber-500" />
                </div>
                <h3 class="text-lg font-semibold text-slate-800">Personal Victories</h3>
            </div>
        </template>

        <div v-if="pbs.length > 0" class="space-y-3">
            <div
                v-for="pb in pbs.slice(0, 5)"
                :key="pb.id"
                class="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
            >
                <div>
                    <p class="text-sm font-medium text-slate-800">{{ pb.exercise_name || 'Exercise' }}</p>
                    <p class="text-xs text-slate-500">{{ formatDate(pb.achieved_at) }}</p>
                </div>
                <div class="text-right">
                    <p class="text-lg font-bold text-teal-600">{{ pb.weight }}kg</p>
                    <p class="text-xs text-slate-500">× {{ pb.reps }} reps</p>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-6">
            <div class="w-12 h-12 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-3">
                <UIcon name="i-heroicons-trophy" class="w-6 h-6 text-slate-400" />
            </div>
            <p class="text-sm text-slate-500">No personal bests yet</p>
            <p class="text-xs text-slate-400 mt-1">Keep training to set your first PR!</p>
        </div>
    </UCard>
</template>
