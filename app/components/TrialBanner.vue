<script setup lang="ts">
interface Props {
    daysRemaining: number
}

defineProps<Props>()

const emit = defineEmits<{
    dismiss: []
}>()

const dismissed = ref(false)

// Check localStorage for dismissal
onMounted(() => {
    if (import.meta.client) {
        const dismissedUntil = localStorage.getItem('trial-banner-dismissed')
        if (dismissedUntil) {
            const until = new Date(dismissedUntil)
            if (until > new Date()) {
                dismissed.value = true
            }
        }
    }
})

const handleDismiss = () => {
    // Dismiss for 24 hours
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    localStorage.setItem('trial-banner-dismissed', tomorrow.toISOString())
    dismissed.value = true
    emit('dismiss')
}
</script>

<template>
    <div 
        v-if="!dismissed && daysRemaining > 0" 
        class="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-4 mb-4 shadow-lg shadow-teal-500/20"
    >
        <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <UIcon name="i-heroicons-sparkles" class="w-5 h-5 text-white" />
                </div>
                <div>
                    <p class="text-white font-semibold">Pro Trial Active</p>
                    <p class="text-teal-100 text-sm">
                        {{ daysRemaining }} day{{ daysRemaining !== 1 ? 's' : '' }} remaining
                    </p>
                </div>
            </div>
            <UButton
                @click="handleDismiss"
                color="white"
                variant="ghost"
                size="xs"
                icon="i-heroicons-x-mark"
                aria-label="Dismiss"
            />
        </div>
    </div>
</template>
