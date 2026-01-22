<template>
  <div>
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">My PT Packages</h1>
      <p class="text-sm text-gray-600 mt-1">Manage your training credits</p>
    </div>

    <!-- Active Package -->
    <UCard class="mb-6">
      <template #header>
        <div class="flex justify-between items-center">
          <h2 class="text-lg font-semibold text-gray-900">Active Package</h2>
          <UBadge color="success" variant="subtle">Active</UBadge>
        </div>
      </template>

      <div class="space-y-4">
        <div>
          <p class="text-2xl font-bold text-primary">10-Session Package</p>
          <p class="text-sm text-gray-600 mt-1">Valid until March 31, 2026</p>
        </div>

        <div class="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div>
            <p class="text-sm text-gray-600">Sessions Used</p>
            <p class="text-xl font-semibold text-gray-900">2</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Remaining</p>
            <p class="text-xl font-semibold text-primary">8</p>
          </div>
        </div>

        <UProgress 
          :value="80"
          color="primary"
          size="md"
        />
      </div>
    </UCard>

    <!-- Package History -->
    <div class="mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Package History</h2>
      
      <div class="space-y-3">
        <UCard 
          v-for="pkg in mockHistory" 
          :key="pkg.id"
        >
          <div class="flex justify-between items-start">
            <div>
              <p class="font-semibold text-gray-900">{{ pkg.name }}</p>
              <p class="text-sm text-gray-600 mt-1">{{ pkg.period }}</p>
            </div>
            <UBadge :color="pkg.status === 'completed' ? 'neutral' : 'success'" variant="subtle">
              {{ pkg.status === 'completed' ? 'Completed' : 'Active' }}
            </UBadge>
          </div>
        </UCard>
      </div>
    </div>

    <!-- Purchase New Package -->
    <UButton 
      color="primary" 
      variant="outline" 
      block 
      icon="i-heroicons-plus"
    >
      Purchase New Package
    </UButton>
  </div>
</template>

<script setup lang="ts">
// Mock package history
const mockHistory = ref([
  {
    id: 1,
    name: '10-Session Package',
    period: 'Jan 1, 2026 - Mar 31, 2026',
    status: 'active'
  },
  {
    id: 2,
    name: '8-Session Package',
    period: 'Oct 1, 2025 - Dec 31, 2025',
    status: 'completed'
  }
])
</script>
