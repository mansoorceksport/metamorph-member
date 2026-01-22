<script setup lang="ts">
const { 
    loading, 
    dashboard, 
    volumeHistory, 
    pbs, 
    trialDaysRemaining, 
    showRenewalPulse,
    loadAll 
} = useMemberData()

// Load dashboard data on mount
onMounted(() => {
    loadAll()
})
</script>

<template>
    <div class="space-y-6">
        <!-- Trial Banner -->
        <TrialBanner 
            v-if="trialDaysRemaining && trialDaysRemaining > 0" 
            :days-remaining="trialDaysRemaining" 
        />

        <!-- Header -->
        <div>
            <h1 class="text-2xl font-bold text-slate-900">My Progress</h1>
            <p class="text-sm text-slate-500 mt-1">Track your transformation journey</p>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="space-y-4">
            <USkeleton class="h-32 w-full rounded-xl" />
            <USkeleton class="h-48 w-full rounded-xl" />
            <USkeleton class="h-32 w-full rounded-xl" />
        </div>

        <!-- Dashboard Content -->
        <template v-else>
            <!-- Momentum Header -->
            <MomentumHeader
                :remaining-sessions="dashboard?.remaining_sessions ?? 0"
                :total-sessions="dashboard?.total_sessions ?? 0"
                :next-schedule="dashboard?.next_schedule"
                :show-renewal-pulse="showRenewalPulse"
            />

            <!-- Personal Victories (PRs) -->
            <PRCard :pbs="pbs ?? []" />

            <!-- XP Mountain Chart -->
            <ClientOnly>
                <XPMountain :volumes="volumeHistory ?? []" />
            </ClientOnly>

            <!-- AI Transformation Recap -->
            <AIRecapCard :scan="dashboard?.latest_scan" />

            <!-- Quick Actions -->
            <div class="grid grid-cols-2 gap-4 pt-2">
                <UButton
                    to="/scans/digitize"
                    color="primary"
                    variant="soft"
                    block
                    icon="i-heroicons-camera"
                >
                    Upload Scan
                </UButton>

                <UButton
                    to="/contracts"
                    color="neutral"
                    variant="soft"
                    block
                    icon="i-heroicons-ticket"
                >
                    My Packages
                </UButton>
            </div>
        </template>
    </div>
</template>
