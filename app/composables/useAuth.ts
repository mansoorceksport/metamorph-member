import {
    signInWithPopup,
    GoogleAuthProvider,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    type User
} from 'firebase/auth'

// Global flag to prevent duplicate listener registration
let authListenerInitialized = false

export const useAuth = () => {
    const { auth } = useFirebase()
    const user = useState<User | null>('firebase-user', () => null)
    // Configure cookie with proper options - short-lived access token
    const metamorphToken = useCookie<string | null>('metamorph-token', {
        sameSite: 'lax',
        secure: false,   // Allow over HTTP in development
        maxAge: 60 * 15, // 15 minutes (matches access token expiry)
    })
    const loading = useState<boolean>('firebase-loading', () => true)
    const error = useState<string | null>('firebase-error', () => null)

    // Initialize auth state listener ONCE
    if (import.meta.client && !authListenerInitialized) {
        authListenerInitialized = true

        onAuthStateChanged(auth, async (currentUser) => {
            user.value = currentUser
            if (currentUser) {
                // Only exchange token if we don't already have a valid metamorph token
                if (!metamorphToken.value) {
                    try {
                        console.log('[Auth] No metamorph token, exchanging Firebase token...')
                        const token = await currentUser.getIdToken()
                        await exchangeToken(token)
                    } catch (e) {
                        console.error('[Auth] Token exchange failed on init', e)
                    }
                } else {
                    console.log('[Auth] Already have metamorph token, skipping exchange')
                }
            }
            loading.value = false
        })
    }

    const exchangeToken = async (firebaseIdToken: string) => {
        try {
            const response = await $fetch<{
                token: string
                expires_in?: number
            }>('/api/v1/auth/login', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${firebaseIdToken}`,
                    'Accept': 'application/json'
                },
                credentials: 'include', // Include cookies for refresh token
            })

            // Store the access token
            if (response?.token) {
                metamorphToken.value = response.token
                console.log('[Auth] Token exchanged, expires in:', response.expires_in || 900, 'seconds')
            }
        } catch (err: any) {
            // Handle role-based access denial (403 Forbidden)
            if (err?.response?.status === 403 || err?.status === 403) {
                throw new Error('Access denied. This app is for members only.')
            }
            console.error('Backend token exchange failed:', err)
            throw new Error('Failed to authenticate with backend')
        }
    }

    const signInWithGoogle = async () => {
        loading.value = true
        error.value = null

        try {
            const provider = new GoogleAuthProvider()
            const result = await signInWithPopup(auth, provider)

            // Explicitly exchange token to ensure backend session is created immediately
            const token = await result.user.getIdToken()
            await exchangeToken(token)

            user.value = result.user
            return result.user
        } catch (err: any) {
            // Handle popup closed by user
            if (err.code === 'auth/popup-closed-by-user') {
                error.value = null // Don't show error for user-initiated cancel
                return null
            }
            error.value = err.message || 'Failed to sign in with Google'
            throw err
        } finally {
            loading.value = false
        }
    }

    const signOut = async () => {
        loading.value = true
        error.value = null

        try {
            // Call backend logout to revoke refresh token
            try {
                await $fetch('/api/v1/auth/logout', {
                    method: 'POST',
                    credentials: 'include',
                })
                console.log('[Auth] Backend logout successful')
            } catch (e) {
                console.warn('[Auth] Backend logout failed, continuing with local logout:', e)
            }

            await firebaseSignOut(auth)
            user.value = null
            metamorphToken.value = null

            console.log('[Auth] Logout complete')
        } catch (err: any) {
            error.value = err.message || 'Failed to sign out'
            throw err
        } finally {
            loading.value = false
        }
    }

    const isAuthenticated = computed(() => !!user.value && !!metamorphToken.value)

    return {
        user: readonly(user),
        metamorphToken: readonly(metamorphToken),
        loading: readonly(loading),
        error: readonly(error),
        isAuthenticated,
        signInWithGoogle,
        signOut
    }
}
