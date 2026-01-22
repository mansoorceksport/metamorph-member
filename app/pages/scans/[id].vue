<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { apiFetch } = useApi()

const scanId = computed(() => route.params.id as string)

const scan = ref<any>(null)
const isLoading = ref(true)
const error = ref<string | null>(null)

// Load scan data
async function loadScan() {
    isLoading.value = true
    error.value = null
    try {
        const response = await apiFetch<any>(`/v1/me/scans/${scanId.value}`)
        // Handle { success: true, data: {...} } response format
        scan.value = response?.data || response
    } catch (err: any) {
        error.value = err.message || 'Failed to load scan'
        console.error('[Scan] Load error:', err)
    } finally {
        isLoading.value = false
    }
}

// Format date
const scanDate = computed(() => {
    if (!scan.value) return ''
    const date = new Date(scan.value.test_date_time || scan.value.metadata?.processed_at)
    return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    })
})

// Helper to safely get a numeric value
function safeNumber(val: any): number {
    if (typeof val === 'number') return val
    if (typeof val === 'string') return parseFloat(val) || 0
    if (val && typeof val === 'object') {
        if ('mass' in val) return safeNumber(val.mass)
        if ('value' in val) return safeNumber(val.value)
    }
    return 0
}

function safePercentage(val: any): number {
    if (typeof val === 'number') return 100
    if (val && typeof val === 'object' && 'percentage' in val) {
        return safeNumber(val.percentage)
    }
    return 0
}

// Segmental lean data
const segmentalLean = computed(() => {
    if (!scan.value?.segmental_lean) return null
    const sl = scan.value.segmental_lean
    return {
        leftArm: { mass: safeNumber(sl.left_arm), pct: safePercentage(sl.left_arm) },
        rightArm: { mass: safeNumber(sl.right_arm), pct: safePercentage(sl.right_arm) },
        trunk: { mass: safeNumber(sl.trunk), pct: safePercentage(sl.trunk) },
        leftLeg: { mass: safeNumber(sl.left_leg), pct: safePercentage(sl.left_leg) },
        rightLeg: { mass: safeNumber(sl.right_leg), pct: safePercentage(sl.right_leg) }
    }
})

// Segmental fat data
const segmentalFat = computed(() => {
    if (!scan.value?.segmental_fat) return null
    const sf = scan.value.segmental_fat
    return {
        leftArm: { mass: safeNumber(sf.left_arm), pct: safePercentage(sf.left_arm) },
        rightArm: { mass: safeNumber(sf.right_arm), pct: safePercentage(sf.right_arm) },
        trunk: { mass: safeNumber(sf.trunk), pct: safePercentage(sf.trunk) },
        leftLeg: { mass: safeNumber(sf.left_leg), pct: safePercentage(sf.left_leg) },
        rightLeg: { mass: safeNumber(sf.right_leg), pct: safePercentage(sf.right_leg) }
    }
})

onMounted(() => {
    loadScan()
})
</script>

<template>
    <div class="pb-8">
        <!-- Header -->
        <div class="flex items-center gap-3 mb-6">
            <UButton
                icon="i-heroicons-arrow-left"
                color="neutral"
                variant="ghost"
                @click="router.push('/scans')"
            />
            <div>
                <h1 class="text-xl font-bold text-slate-900">Scan Details</h1>
                <p class="text-sm text-slate-500">{{ scanDate }}</p>
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="space-y-4">
                <USkeleton class="h-64 w-full rounded-xl" />
                <USkeleton class="h-48 w-full rounded-xl" />
            </div>
            <div class="space-y-4">
                <USkeleton class="h-32 w-full rounded-xl" />
                <USkeleton class="h-32 w-full rounded-xl" />
                <USkeleton class="h-32 w-full rounded-xl" />
            </div>
        </div>

        <!-- Error State -->
        <UAlert 
            v-else-if="error"
            color="error"
            icon="i-heroicons-exclamation-circle"
            title="Failed to load scan"
            :description="error"
        />

        <!-- Content - Split Screen on Desktop -->
        <div v-else-if="scan" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- LEFT COLUMN: Scan Image + AI Analysis -->
            <div class="space-y-4">
                <!-- Scan Image -->
                <UCard v-if="scan.metadata?.image_url">
                    <template #header>
                        <div class="flex items-center gap-2">
                            <UIcon name="i-heroicons-document" class="w-5 h-5 text-teal-500" />
                            <h2 class="font-semibold text-slate-800">Scan Document</h2>
                        </div>
                    </template>
                    <div class="bg-slate-100 rounded-lg overflow-hidden">
                        <img 
                            :src="scan.metadata.image_url" 
                            alt="InBody Scan"
                            class="w-full h-auto"
                        />
                    </div>
                </UCard>

                <!-- AI Analysis -->
                <UCard v-if="scan.analysis">
                    <template #header>
                        <div class="flex items-center gap-2">
                            <UIcon name="i-heroicons-sparkles" class="w-5 h-5 text-blue-500" />
                            <h2 class="font-semibold text-blue-700">AI Analysis</h2>
                        </div>
                    </template>
                    
                    <p v-if="scan.analysis.summary" class="text-sm text-slate-600 leading-relaxed mb-4">
                        {{ scan.analysis.summary }}
                    </p>
                    
                    <!-- Positive Feedback -->
                    <div v-if="scan.analysis.positive_feedback?.length" class="mb-4">
                        <p class="text-xs font-medium text-emerald-600 uppercase mb-2 flex items-center gap-1">
                            <UIcon name="i-heroicons-check-circle" class="w-4 h-4" />
                            What's Going Well
                        </p>
                        <ul class="space-y-2">
                            <li 
                                v-for="(item, i) in scan.analysis.positive_feedback" 
                                :key="'pos-'+i"
                                class="flex items-start gap-2 text-sm text-slate-600 bg-emerald-50 p-2 rounded-lg"
                            >
                                <UIcon name="i-heroicons-star" class="w-4 h-4 mt-0.5 text-emerald-500 flex-shrink-0" />
                                <span>{{ item }}</span>
                            </li>
                        </ul>
                    </div>
                    
                    <!-- Improvements -->
                    <div v-if="scan.analysis.improvements?.length" class="mb-4">
                        <p class="text-xs font-medium text-amber-600 uppercase mb-2 flex items-center gap-1">
                            <UIcon name="i-heroicons-arrow-trending-up" class="w-4 h-4" />
                            Areas for Improvement
                        </p>
                        <ul class="space-y-2">
                            <li 
                                v-for="(item, i) in scan.analysis.improvements" 
                                :key="'imp-'+i"
                                class="flex items-start gap-2 text-sm text-slate-600 bg-amber-50 p-2 rounded-lg"
                            >
                                <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 mt-0.5 text-amber-500 flex-shrink-0" />
                                <span>{{ item }}</span>
                            </li>
                        </ul>
                    </div>
                    
                    <!-- Advice -->
                    <div v-if="scan.analysis.advice?.length" class="space-y-2">
                        <p class="text-xs font-medium text-blue-600 uppercase mb-2 flex items-center gap-1">
                            <UIcon name="i-heroicons-light-bulb" class="w-4 h-4" />
                            Recommendations
                        </p>
                        <ul class="space-y-2">
                            <li 
                                v-for="(advice, i) in scan.analysis.advice" 
                                :key="i"
                                class="flex items-start gap-2 text-sm text-slate-600 bg-blue-50 p-2 rounded-lg"
                            >
                                <UIcon name="i-heroicons-light-bulb" class="w-4 h-4 mt-0.5 text-blue-500 flex-shrink-0" />
                                <span>{{ advice }}</span>
                            </li>
                        </ul>
                    </div>
                </UCard>
            </div>

            <!-- RIGHT COLUMN: Metrics -->
            <div class="space-y-4">
                <!-- Key Metrics -->
                <UCard>
                    <template #header>
                        <div class="flex items-center gap-2">
                            <UIcon name="i-heroicons-chart-bar" class="w-5 h-5 text-teal-500" />
                            <h2 class="font-semibold text-slate-800">Key Metrics</h2>
                        </div>
                    </template>
                    <div class="grid grid-cols-2 gap-3">
                        <div class="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
                            <p class="text-xs opacity-80 uppercase">Weight</p>
                            <p class="text-2xl font-bold">{{ scan.weight?.toFixed(1) || '--' }}</p>
                            <p class="text-xs opacity-80">kg</p>
                        </div>
                        <div class="bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl p-4 text-white">
                            <p class="text-xs opacity-80 uppercase">SMM</p>
                            <p class="text-2xl font-bold">{{ scan.smm?.toFixed(1) || '--' }}</p>
                            <p class="text-xs opacity-80">kg</p>
                        </div>
                        <div class="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 text-white">
                            <p class="text-xs opacity-80 uppercase">Body Fat</p>
                            <p class="text-2xl font-bold">{{ scan.pbf?.toFixed(1) || '--' }}</p>
                            <p class="text-xs opacity-80">%</p>
                        </div>
                        <div class="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
                            <p class="text-xs opacity-80 uppercase">BMI</p>
                            <p class="text-2xl font-bold">{{ scan.bmi?.toFixed(1) || '--' }}</p>
                            <p class="text-xs opacity-80">kg/m²</p>
                        </div>
                    </div>
                </UCard>

                <!-- Health Indicators -->
                <UCard>
                    <template #header>
                        <div class="flex items-center gap-2">
                            <UIcon name="i-heroicons-heart" class="w-5 h-5 text-red-500" />
                            <h2 class="font-semibold text-slate-800">Health Indicators</h2>
                        </div>
                    </template>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="text-center p-3 bg-indigo-50 rounded-xl">
                            <p class="text-xs text-slate-500 mb-1">InBody Score</p>
                            <p class="text-xl font-bold text-indigo-600">{{ scan.inbody_score || '--' }}</p>
                            <p class="text-xs text-slate-400">/ 100</p>
                        </div>
                        <div class="text-center p-3 bg-rose-50 rounded-xl">
                            <p class="text-xs text-slate-500 mb-1">BMR</p>
                            <p class="text-xl font-bold text-rose-600">{{ scan.bmr || '--' }}</p>
                            <p class="text-xs text-slate-400">kcal</p>
                        </div>
                        <div class="text-center p-3 rounded-xl" :class="scan.visceral_fat > 10 ? 'bg-red-50' : 'bg-emerald-50'">
                            <p class="text-xs text-slate-500 mb-1">Visceral Fat</p>
                            <p class="text-xl font-bold" :class="scan.visceral_fat > 10 ? 'text-red-600' : 'text-emerald-600'">{{ scan.visceral_fat || '--' }}</p>
                            <p class="text-xs text-slate-400">Level (1-20)</p>
                        </div>
                        <div class="text-center p-3 bg-orange-50 rounded-xl">
                            <p class="text-xs text-slate-500 mb-1">Body Fat Mass</p>
                            <p class="text-xl font-bold text-orange-600">{{ scan.body_fat_mass?.toFixed(1) || '--' }}</p>
                            <p class="text-xs text-slate-400">kg</p>
                        </div>
                        <div class="text-center p-3 bg-teal-50 rounded-xl">
                            <p class="text-xs text-slate-500 mb-1">Fat Free Mass</p>
                            <p class="text-xl font-bold text-teal-600">{{ scan.fat_free_mass?.toFixed(1) || '--' }}</p>
                            <p class="text-xs text-slate-400">kg</p>
                        </div>
                        <div class="text-center p-3 rounded-xl" :class="scan.whr > 0.95 ? 'bg-amber-50' : 'bg-green-50'">
                            <p class="text-xs text-slate-500 mb-1">Waist-Hip</p>
                            <p class="text-xl font-bold" :class="scan.whr > 0.95 ? 'text-amber-600' : 'text-green-600'">{{ scan.whr?.toFixed(2) || '--' }}</p>
                            <p class="text-xs text-slate-400">ratio</p>
                        </div>
                    </div>
                </UCard>

                <!-- Control Guide -->
                <UCard>
                    <template #header>
                        <div class="flex items-center gap-2">
                            <UIcon name="i-heroicons-adjustments-horizontal" class="w-5 h-5 text-cyan-500" />
                            <h2 class="font-semibold text-slate-800">Control Guide</h2>
                        </div>
                    </template>
                    <div class="space-y-3">
                        <div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <span class="text-sm text-slate-600">Target Weight</span>
                            <span class="text-lg font-bold text-teal-600">{{ scan.target_weight?.toFixed(1) || '--' }} kg</span>
                        </div>
                        <div class="flex items-center justify-between p-3 rounded-lg" :class="scan.weight_control < 0 ? 'bg-red-50' : 'bg-emerald-50'">
                            <span class="text-sm text-slate-600">Weight Control</span>
                            <span class="text-lg font-bold" :class="scan.weight_control < 0 ? 'text-red-600' : 'text-emerald-600'">
                                {{ scan.weight_control > 0 ? '+' : '' }}{{ scan.weight_control?.toFixed(1) || '--' }} kg
                            </span>
                        </div>
                        <div class="flex items-center justify-between p-3 rounded-lg" :class="scan.fat_control < 0 ? 'bg-emerald-50' : 'bg-red-50'">
                            <span class="text-sm text-slate-600">Fat Control</span>
                            <span class="text-lg font-bold" :class="scan.fat_control < 0 ? 'text-emerald-600' : 'text-red-600'">
                                {{ scan.fat_control > 0 ? '+' : '' }}{{ scan.fat_control?.toFixed(1) || '--' }} kg
                            </span>
                        </div>
                        <div class="flex items-center justify-between p-3 rounded-lg" :class="scan.muscle_control > 0 ? 'bg-emerald-50' : 'bg-amber-50'">
                            <span class="text-sm text-slate-600">Muscle Control</span>
                            <span class="text-lg font-bold" :class="scan.muscle_control > 0 ? 'text-emerald-600' : 'text-amber-600'">
                                {{ scan.muscle_control > 0 ? '+' : '' }}{{ scan.muscle_control?.toFixed(1) || '--' }} kg
                            </span>
                        </div>
                        <div class="flex items-center justify-between p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg">
                            <span class="text-sm text-slate-600">Daily Calorie Target</span>
                            <span class="text-lg font-bold text-amber-600">{{ scan.recommended_calorie_intake || '--' }} kcal</span>
                        </div>
                    </div>
                </UCard>

                <!-- Segmental Lean -->
                <UCard v-if="segmentalLean">
                    <template #header>
                        <div class="flex items-center gap-2">
                            <span class="w-3 h-3 rounded-full bg-teal-500" />
                            <h2 class="font-semibold text-slate-800">Segmental Lean (Muscle)</h2>
                        </div>
                    </template>
                    <div class="flex items-center justify-center gap-4">
                        <div class="text-right space-y-3">
                            <div>
                                <p class="text-xs text-slate-500">Left Arm</p>
                                <p class="font-bold text-lg text-teal-600">{{ segmentalLean.leftArm.mass.toFixed(1) }} kg</p>
                                <p class="text-xs text-slate-400">{{ segmentalLean.leftArm.pct.toFixed(0) }}%</p>
                            </div>
                            <div>
                                <p class="text-xs text-slate-500">Left Leg</p>
                                <p class="font-bold text-lg text-teal-600">{{ segmentalLean.leftLeg.mass.toFixed(1) }} kg</p>
                                <p class="text-xs text-slate-400">{{ segmentalLean.leftLeg.pct.toFixed(0) }}%</p>
                            </div>
                        </div>
                        <div class="w-20 h-32 relative">
                            <svg viewBox="0 0 100 160" class="w-full h-full">
                                <circle cx="50" cy="15" r="12" fill="currentColor" class="text-slate-300" />
                                <rect x="30" y="30" width="40" height="50" rx="5" fill="currentColor" class="text-teal-400" opacity="0.8" />
                                <rect x="10" y="35" width="15" height="40" rx="5" fill="currentColor" class="text-teal-300" opacity="0.8" />
                                <rect x="75" y="35" width="15" height="40" rx="5" fill="currentColor" class="text-teal-300" opacity="0.8" />
                                <rect x="32" y="85" width="15" height="55" rx="5" fill="currentColor" class="text-teal-500" opacity="0.8" />
                                <rect x="53" y="85" width="15" height="55" rx="5" fill="currentColor" class="text-teal-500" opacity="0.8" />
                            </svg>
                            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                <p class="text-xs text-white font-medium">Trunk</p>
                                <p class="font-bold text-sm text-white">{{ segmentalLean.trunk.mass.toFixed(1) }}</p>
                            </div>
                        </div>
                        <div class="text-left space-y-3">
                            <div>
                                <p class="text-xs text-slate-500">Right Arm</p>
                                <p class="font-bold text-lg text-teal-600">{{ segmentalLean.rightArm.mass.toFixed(1) }} kg</p>
                                <p class="text-xs text-slate-400">{{ segmentalLean.rightArm.pct.toFixed(0) }}%</p>
                            </div>
                            <div>
                                <p class="text-xs text-slate-500">Right Leg</p>
                                <p class="font-bold text-lg text-teal-600">{{ segmentalLean.rightLeg.mass.toFixed(1) }} kg</p>
                                <p class="text-xs text-slate-400">{{ segmentalLean.rightLeg.pct.toFixed(0) }}%</p>
                            </div>
                        </div>
                    </div>
                </UCard>

                <!-- Segmental Fat -->
                <UCard v-if="segmentalFat">
                    <template #header>
                        <div class="flex items-center gap-2">
                            <span class="w-3 h-3 rounded-full bg-orange-500" />
                            <h2 class="font-semibold text-slate-800">Segmental Fat</h2>
                        </div>
                    </template>
                    <div class="flex items-center justify-center gap-4">
                        <div class="text-right space-y-3">
                            <div>
                                <p class="text-xs text-slate-500">Left Arm</p>
                                <p class="font-bold text-lg text-orange-600">{{ segmentalFat.leftArm.mass.toFixed(1) }} kg</p>
                                <p class="text-xs" :class="segmentalFat.leftArm.pct > 160 ? 'text-red-500' : 'text-slate-400'">{{ segmentalFat.leftArm.pct.toFixed(0) }}%</p>
                            </div>
                            <div>
                                <p class="text-xs text-slate-500">Left Leg</p>
                                <p class="font-bold text-lg text-orange-600">{{ segmentalFat.leftLeg.mass.toFixed(1) }} kg</p>
                                <p class="text-xs" :class="segmentalFat.leftLeg.pct > 160 ? 'text-red-500' : 'text-slate-400'">{{ segmentalFat.leftLeg.pct.toFixed(0) }}%</p>
                            </div>
                        </div>
                        <div class="w-20 h-32 relative">
                            <svg viewBox="0 0 100 160" class="w-full h-full">
                                <circle cx="50" cy="15" r="12" fill="currentColor" class="text-slate-300" />
                                <rect x="30" y="30" width="40" height="50" rx="5" fill="currentColor" class="text-orange-400" opacity="0.8" />
                                <rect x="10" y="35" width="15" height="40" rx="5" fill="currentColor" class="text-orange-300" opacity="0.8" />
                                <rect x="75" y="35" width="15" height="40" rx="5" fill="currentColor" class="text-orange-300" opacity="0.8" />
                                <rect x="32" y="85" width="15" height="55" rx="5" fill="currentColor" class="text-orange-500" opacity="0.8" />
                                <rect x="53" y="85" width="15" height="55" rx="5" fill="currentColor" class="text-orange-500" opacity="0.8" />
                            </svg>
                            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                <p class="text-xs text-white font-medium">Trunk</p>
                                <p class="font-bold text-sm text-white">{{ segmentalFat.trunk.mass.toFixed(1) }}</p>
                            </div>
                        </div>
                        <div class="text-left space-y-3">
                            <div>
                                <p class="text-xs text-slate-500">Right Arm</p>
                                <p class="font-bold text-lg text-orange-600">{{ segmentalFat.rightArm.mass.toFixed(1) }} kg</p>
                                <p class="text-xs" :class="segmentalFat.rightArm.pct > 160 ? 'text-red-500' : 'text-slate-400'">{{ segmentalFat.rightArm.pct.toFixed(0) }}%</p>
                            </div>
                            <div>
                                <p class="text-xs text-slate-500">Right Leg</p>
                                <p class="font-bold text-lg text-orange-600">{{ segmentalFat.rightLeg.mass.toFixed(1) }} kg</p>
                                <p class="text-xs" :class="segmentalFat.rightLeg.pct > 160 ? 'text-red-500' : 'text-slate-400'">{{ segmentalFat.rightLeg.pct.toFixed(0) }}%</p>
                            </div>
                        </div>
                    </div>
                </UCard>
            </div>
        </div>
    </div>
</template>
