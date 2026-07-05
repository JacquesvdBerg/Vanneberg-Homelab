import type { User } from '@supabase/supabase-js'

export function useAuth() {
  const supabase = useSupabase()
  const user = useState<User | null>('auth-user', () => null)
  const loading = useState('auth-loading', () => true)

  async function fetchUser() {
    loading.value = true
    const { data } = await supabase.auth.getUser()
    user.value = data.user
    loading.value = false
    return data.user
  }

  async function signIn(email: string, password: string) {
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      throw new Error('Email and password are required')
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    })
    if (error) throw error
    user.value = data.user
    return data
  }

  async function signOut() {
    await supabase.auth.signOut()
    user.value = null
    await navigateTo('/login')
  }

  if (import.meta.client) {
    const subscribed = useState('auth-subscribed', () => false)
    if (!subscribed.value) {
      subscribed.value = true
      supabase.auth.onAuthStateChange((_event, session) => {
        user.value = session?.user ?? null
      })
    }
  }

  return {
    user,
    loading,
    fetchUser,
    signIn,
    signOut,
  }
}
