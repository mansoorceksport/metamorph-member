<script setup lang="ts">
import { Line } from 'vue-chartjs'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler
} from 'chart.js'

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler
)

interface VolumePoint {
    date: string
    total_volume: number
}

interface Props {
    volumes: VolumePoint[]
}

const props = defineProps<Props>()

const chartData = computed(() => ({
    labels: props.volumes.map(v => {
        const date = new Date(v.date)
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }),
    datasets: [{
        label: 'Training Volume',
        data: props.volumes.map(v => v.total_volume),
        fill: true,
        backgroundColor: 'rgba(20, 184, 166, 0.1)',
        borderColor: 'rgb(20, 184, 166)',
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: 'rgb(20, 184, 166)'
    }]
}))

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: false
        },
        tooltip: {
            backgroundColor: '#0f172a',
            titleColor: '#fff',
            bodyColor: '#fff',
            cornerRadius: 8,
            padding: 12,
            callbacks: {
                label: (context: any) => `Volume: ${context.raw.toLocaleString()} kg`
            }
        }
    },
    scales: {
        x: {
            display: true,
            grid: {
                display: false
            },
            ticks: {
                color: '#94a3b8',
                font: { size: 10 },
                maxTicksLimit: 6
            }
        },
        y: {
            display: true,
            grid: {
                color: '#f1f5f9'
            },
            ticks: {
                color: '#94a3b8',
                font: { size: 10 },
                callback: (value: number) => value >= 1000 ? `${value / 1000}k` : value
            }
        }
    }
}

const totalVolume = computed(() => {
    return props.volumes.reduce((sum, v) => sum + v.total_volume, 0)
})
</script>

<template>
    <UCard>
        <template #header>
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
                        <UIcon name="i-heroicons-chart-bar" class="w-5 h-5 text-teal-500" />
                    </div>
                    <h3 class="text-lg font-semibold text-slate-800">XP Mountain</h3>
                </div>
                <div class="text-right" v-if="totalVolume > 0">
                    <p class="text-xs text-slate-500">Total Volume</p>
                    <p class="text-sm font-bold text-teal-600">{{ totalVolume.toLocaleString() }} kg</p>
                </div>
            </div>
        </template>

        <div v-if="volumes.length > 0" class="h-48">
            <Line :data="chartData" :options="chartOptions" />
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-8">
            <div class="w-12 h-12 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-3">
                <UIcon name="i-heroicons-chart-bar" class="w-6 h-6 text-slate-400" />
            </div>
            <p class="text-sm text-slate-500">No training data yet</p>
            <p class="text-xs text-slate-400 mt-1">Complete workouts to see your progress</p>
        </div>
    </UCard>
</template>
