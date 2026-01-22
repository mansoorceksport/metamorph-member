<template>
  <div>
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Upload InBody Scan</h1>
      <p class="text-sm text-gray-600 mt-1">Digitize your scan for AI analysis</p>
    </div>

    <!-- Upload Card -->
    <UCard>
      <div class="space-y-6">
        <!-- Camera/Upload Area -->
        <div 
          class="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer"
          @click="handleUploadClick"
        >
          <UIcon name="i-heroicons-camera" class="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p class="text-lg font-medium text-gray-700 mb-2">Take Photo or Upload</p>
          <p class="text-sm text-gray-500">Tap to capture your InBody scan sheet</p>
        </div>

        <!-- Instructions -->
        <UAlert
          color="blue"
          variant="soft"
          icon="i-heroicons-information-circle"
          title="Tips for best results"
        >
          <template #description>
            <ul class="list-disc list-inside space-y-1 text-sm mt-2">
              <li>Ensure good lighting</li>
              <li>Capture the entire scan sheet</li>
              <li>Avoid glare and shadows</li>
              <li>Keep the sheet flat and straight</li>
            </ul>
          </template>
        </UAlert>

        <!-- Action Buttons -->
        <div class="flex gap-3">
          <UButton color="gray" variant="outline" block @click="navigateTo('/scans')">
            Cancel
          </UButton>
          <UButton color="primary" block disabled>
            Process Scan
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const handleUploadClick = () => {
  // Placeholder for camera/file upload logic
  console.log('Upload clicked - implement camera/file picker')
}
</script>
