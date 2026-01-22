<script setup lang="ts">
interface Props {
    scan?: {
        muscle_mass?: number
        body_fat_mass?: number
        body_fat_percentage?: number
        weight?: number
        test_date_time?: string
    } | null
}

const props = defineProps<Props>()

const hasData = computed(() => !!props.scan)

const insights = computed(() => {
    if (!props.scan) return []
    
    const result = []
    
    if (props.scan.muscle_mass) {
        result.push({
            icon: 'i-heroicons-bolt',
            text: `Muscle Mass: ${props.scan.muscle_mass.toFixed(1)} kg`,
            color: 'text-teal-600'
        })
    }
    
    if (props.scan.body_fat_percentage) {
        result.push({
            icon: 'i-heroicons-fire',
            text: `Body Fat: ${props.scan.body_fat_percentage.toFixed(1)}%`,
            color: 'text-orange-500'
        })
    }
    
    if (props.scan.weight) {
        result.push({
            icon: 'i-heroicons-scale',
            text: `Weight: ${props.scan.weight.toFixed(1)} kg`,
            color: 'text-slate-600'
        })
    }
    
    return result
})

const scanDate = computed(() => {
    if (!props.scan?.test_date_time) return null
    const date = new Date(props.scan.test_date_time)
    return date.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric',
        year: 'numeric'
    })
})
</script>

<template>
    <UAlert
        v-if="hasData"
        color="primary"
        variant="soft"
        icon="i-heroicons-sparkles"
        title="AI Transformation Recap"
        class="border border-teal-100"
    >
        <template #description>
            <div class="space-y-2 mt-2">
                <div 
                    v-for="insight in insights" 
                    :key="insight.text" 
                    class="flex items-center gap-2"
                >
                    <UIcon :name="insight.icon" :class="['w-4 h-4', insight.color]" />
                    <span class="text-sm text-slate-700">{{ insight.text }}</span>
                </div>
                <p v-if="scanDate" class="text-xs text-slate-500 mt-3">
                    Last scan: {{ scanDate }}
                </p>
            </div>
        </template>
        
        <template #actions>
            <UButton 
                to="/scans" 
                color="primary" 
                variant="ghost" 
                size="xs" 
                label="View All Scans" 
            />
        </template>
    </UAlert>

    <!-- No Scan State -->
    <UCard v-else class="bg-slate-50 border-dashed border-2 border-slate-200">
        <div class="text-center py-4">
            <div class="w-12 h-12 mx-auto bg-white rounded-full flex items-center justify-center mb-3 shadow-sm">
                <UIcon name="i-heroicons-sparkles" class="w-6 h-6 text-teal-400" />
            </div>
            <p class="text-sm font-medium text-slate-700">No InBody Scan Yet</p>
            <p class="text-xs text-slate-500 mt-1">Upload your first scan to see AI insights</p>
            <UButton 
                to="/scans/digitize" 
                color="primary" 
                variant="soft" 
                size="sm" 
                icon="i-heroicons-camera"
                class="mt-4"
            >
                Upload Scan
            </UButton>
        </div>
    </UCard>
</template>
