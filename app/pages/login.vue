<script setup lang="ts">
definePageMeta({
  layout: false
})

const { signInWithGoogle, loading, error, isAuthenticated } = useAuth()
const toast = useToast()
const router = useRouter()
const route = useRoute()

// Check if user was redirected due to session expiry
const sessionExpired = computed(() => route.query.reason === 'session_expired')

// Redirect if already authenticated
watchEffect(() => {
  if (isAuthenticated.value) {
    router.push('/')
  }
})

const handleGoogleSignIn = async () => {
  try {
    const user = await signInWithGoogle()
    if (user) {
      toast.add({
        title: 'Welcome!',
        description: 'You have signed in successfully.',
        color: 'success',
        icon: 'i-heroicons-check-circle'
      })
      await router.push('/')
    }
  } catch (err: any) {
    toast.add({
      title: 'Sign In Failed',
      description: err.message || 'Failed to sign in. Please try again.',
      color: 'error',
      icon: 'i-heroicons-exclamation-circle'
    })
  }
}
</script>

<template>
  <UApp>
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-teal-50/40 p-4 relative overflow-hidden">
      <!-- Subtle teal radial accent -->
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(20,184,166,0.08),transparent_50%)] pointer-events-none" />
      
      <!-- Decorative shapes -->
      <div class="absolute top-20 left-10 w-72 h-72 bg-teal-100/30 rounded-full blur-3xl pointer-events-none" />
      <div class="absolute bottom-20 right-10 w-96 h-96 bg-teal-50/50 rounded-full blur-3xl pointer-events-none" />

      <!-- Login Card -->
      <UCard class="relative w-full max-w-md shadow-xl shadow-slate-200/50 border border-slate-100 bg-white/90 backdrop-blur-sm">
        <div class="space-y-8 p-6 sm:p-8">
          <!-- Branding -->
          <div class="flex flex-col items-center justify-center">
            <div class="w-24 h-24 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg shadow-teal-500/25 ring-4 ring-teal-50">
              <svg 
                viewBox="0 0 100 100" 
                class="w-16 h-16" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path 
                  d="M22 50C22 42 28 36 35 36C40 36 45 40 50 50C55 60 60 64 65 64C72 64 78 58 78 50C78 42 72 36 65 36C60 36 55 40 50 50C45 60 40 64 35 64C28 64 22 58 22 50Z" 
                  stroke="white" 
                  stroke-width="5" 
                  stroke-linecap="round" 
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            
            <h1 class="mt-6 text-2xl font-light tracking-[0.25em] text-slate-800 uppercase">
              Metamorph
            </h1>
            <p class="mt-1 text-slate-400 text-xs tracking-[0.2em] uppercase">
              Member Portal
            </p>
          </div>

          <!-- Header -->
          <div class="text-center space-y-2">
            <h2 class="text-xl font-semibold text-slate-900">
              Member Dashboard
            </h2>
            <p class="text-slate-500 text-sm">
              Your Transformation Journey
            </p>
          </div>

          <!-- Session Expired Alert -->
          <UAlert
            v-if="sessionExpired"
            color="warning"
            variant="soft"
            title="Session Expired"
            description="Your session has expired. Please sign in again."
            icon="i-heroicons-clock"
            class="text-sm"
          />

          <!-- Error Display -->
          <UAlert
            v-if="error"
            color="error"
            variant="soft"
            :title="error"
            icon="i-heroicons-exclamation-triangle"
            class="text-sm"
          />

          <!-- Sign In Button -->
          <UButton
            @click="handleGoogleSignIn"
            :loading="loading"
            :disabled="loading"
            color="primary"
            variant="solid"
            size="xl"
            block
            class="font-semibold shadow-lg shadow-teal-500/20 hover:shadow-xl hover:shadow-teal-500/30 transition-all duration-200"
          >
            <template #leading>
              <UIcon name="i-simple-icons-google" class="w-5 h-5" />
            </template>
            {{ loading ? 'Signing in...' : 'Sign in with Google' }}
          </UButton>

          <!-- Footer -->
          <div class="text-center pt-4 border-t border-slate-100">
            <p class="text-xs text-slate-400">
              Powered by Metamorph Intelligence
            </p>
          </div>
        </div>
      </UCard>
    </div>
  </UApp>
</template>
