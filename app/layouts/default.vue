<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <!-- Header with Logout -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div class="container mx-auto px-4 h-14 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center">
            <svg viewBox="0 0 100 100" class="w-5 h-5" fill="none">
              <path 
                d="M22 50C22 42 28 36 35 36C40 36 45 40 50 50C55 60 60 64 65 64C72 64 78 58 78 50C78 42 72 36 65 36C60 36 55 40 50 50C45 60 40 64 35 64C28 64 22 58 22 50Z" 
                stroke="white" 
                stroke-width="6" 
                stroke-linecap="round" 
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <span class="font-semibold text-slate-800">Metamorph</span>
        </div>
        
        <UButton
          @click="handleLogout"
          :loading="loading"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-heroicons-arrow-right-on-rectangle"
        >
          Logout
        </UButton>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="container mx-auto px-4 py-6">
      <slot />
    </main>

    <!-- Mobile Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
      <div class="flex justify-around items-center h-16">
        <NuxtLink
          to="/"
          class="flex flex-col items-center justify-center flex-1 text-gray-600 hover:text-primary transition-colors"
          active-class="text-primary font-semibold"
        >
          <UIcon name="i-heroicons-chart-bar" class="w-6 h-6 mb-1" />
          <span class="text-xs">Progress</span>
        </NuxtLink>

        <NuxtLink
          to="/workouts"
          class="flex flex-col items-center justify-center flex-1 text-gray-600 hover:text-primary transition-colors"
          active-class="text-primary font-semibold"
        >
          <UIcon name="i-heroicons-clipboard-document-list" class="w-6 h-6 mb-1" />
          <span class="text-xs">Workouts</span>
        </NuxtLink>

        <NuxtLink
          to="/scans"
          class="flex flex-col items-center justify-center flex-1 text-gray-600 hover:text-primary transition-colors"
          active-class="text-primary font-semibold"
        >
          <UIcon name="i-heroicons-beaker" class="w-6 h-6 mb-1" />
          <span class="text-xs">InBody</span>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
const { signOut, loading } = useAuth()
const router = useRouter()
const toast = useToast()

const handleLogout = async () => {
  try {
    await signOut()
    toast.add({
      title: 'Signed out',
      description: 'You have been logged out successfully.',
      color: 'neutral',
      icon: 'i-heroicons-check-circle'
    })
    await router.push('/login')
  } catch (err: any) {
    toast.add({
      title: 'Logout Failed',
      description: err.message || 'Failed to sign out.',
      color: 'error',
      icon: 'i-heroicons-exclamation-circle'
    })
  }
}
</script>

