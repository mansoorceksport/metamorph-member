<script setup lang="ts">
interface PersonalBest {
    exercise_name: string
    weight: number
    reps: number
    achieved_at: string
}

const props = defineProps<{
    pbs: PersonalBest[]
}>()

function formatDate(dateStr: string) {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<template>
    <div v-if="pbs.length > 0" class="space-y-3">
        <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <UIcon name="i-heroicons-trophy" class="w-5 h-5 text-teal-500" />
                Top Lifts
            </h2>
            <span class="text-xs text-slate-400">{{ pbs.length }} PRs</span>
        </div>

        <!-- Horizontal Carousel -->
        <div class="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            <div
                v-for="(pb, index) in pbs.slice(0, 5)"
                :key="index"
                class="flex-shrink-0 w-36 bg-white rounded-xl p-3 border border-slate-100 shadow-sm"
            >
                <div class="flex items-center gap-2 mb-2">
                    <div class="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                        <UIcon name="i-heroicons-fire" class="w-4 h-4 text-teal-500" />
                    </div>
                </div>
                <p class="text-xs text-slate-500 truncate mb-1">{{ pb.exercise_name }}</p>
                <p class="text-lg font-bold text-slate-900">{{ pb.weight }} kg</p>
                <p class="text-xs text-slate-400">{{ pb.reps }} reps • {{ formatDate(pb.achieved_at) }}</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>
