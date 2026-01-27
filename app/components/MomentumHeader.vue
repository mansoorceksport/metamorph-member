<script setup lang="ts">
interface Props {
    remainingSessions: number
    totalSessions: number
    nextSchedule?: {
        start_time: string
        coach_id?: string
    } | null
    showRenewalPulse?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    showRenewalPulse: false
})

const progressPercent = computed(() => {
    if (props.totalSessions === 0) return 0
    return Math.round((props.remainingSessions / props.totalSessions) * 100)
})

const nextSessionFormatted = computed(() => {
    if (!props.nextSchedule?.start_time) return null
    const date = new Date(props.nextSchedule.start_time)
    return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }
})
</script>

<template>
    <UCard 
        :class="[
            'transition-all duration-300',
            showRenewalPulse ? 'ring-2 ring-amber-400 shadow-lg shadow-amber-100' : ''
        ]"
    >
        <!-- Renewal Pulse Badge -->
        <div v-if="showRenewalPulse" class="flex items-center gap-2 mb-4 px-3 py-2 bg-amber-50 rounded-lg">
            <UIcon name="i-heroicons-exclamation-triangle" class="w-5 h-5 text-amber-500" />
            <span class="text-sm font-medium text-amber-700">Package Expiring Soon</span>
        </div>

        <div class="space-y-4">
            <!-- Sessions Progress -->
            <div>
                <div class="flex justify-between items-center mb-2">
                    <span class="text-sm font-medium text-slate-600">Remaining Sessions</span>
                    <span class="text-2xl font-bold text-teal-600">
                        {{ remainingSessions }} / {{ totalSessions }}
                    </span>
                </div>
                <UProgress 
                    v-model="progressPercent"
                    :max="100"
                    :color="showRenewalPulse ? 'warning' : 'primary'"
                    size="lg"
                />
            </div>

            <!-- Next Session -->
            <div v-if="nextSessionFormatted" class="pt-4 border-t border-slate-100">
                <div class="flex items-center gap-3">
                    <div class="w-12 h-12 bg-teal-50 rounded-xl flex flex-col items-center justify-center">
                        <span class="text-xs font-medium text-teal-600">{{ nextSessionFormatted.day }}</span>
                        <span class="text-sm font-bold text-teal-700">{{ nextSessionFormatted.date.split(' ')[1] }}</span>
                    </div>
                    <div>
                        <p class="text-sm font-semibold text-slate-800">Next Session</p>
                        <p class="text-xs text-slate-500">{{ nextSessionFormatted.date }} at {{ nextSessionFormatted.time }}</p>
                    </div>
                </div>
            </div>

            <!-- No Sessions Scheduled -->
            <div v-else class="pt-4 border-t border-slate-100 text-center">
                <p class="text-sm text-slate-500">No upcoming sessions</p>
            </div>
        </div>
    </UCard>
</template>
